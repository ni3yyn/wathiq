const GOOGLE_SECURE_TOKEN_JWKS =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

const encoder = new TextEncoder();
let cachedJwks = null;
let cachedJwksAt = 0;

function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJwtSegment(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
}

async function loadJwks(force = false) {
  if (!force && cachedJwks && Date.now() - cachedJwksAt < 60 * 60 * 1000) return cachedJwks;
  const response = await fetch(GOOGLE_SECURE_TOKEN_JWKS, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('FIREBASE_KEY_LOOKUP_FAILED');
  const payload = await response.json();
  if (!Array.isArray(payload.keys) || payload.keys.length === 0) throw new Error('FIREBASE_KEYS_INVALID');
  cachedJwks = payload.keys;
  cachedJwksAt = Date.now();
  return cachedJwks;
}

async function verifyFirebaseAdminToken(request, env) {
  const authorization = request.headers.get('Authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error('AUTH_REQUIRED');

  const segments = match[1].split('.');
  if (segments.length !== 3) throw new Error('INVALID_TOKEN');

  const header = decodeJwtSegment(segments[0]);
  const claims = decodeJwtSegment(segments[1]);
  if (header.alg !== 'RS256' || !header.kid) throw new Error('INVALID_TOKEN_ALGORITHM');

  let keys = await loadJwks();
  let jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) {
    keys = await loadJwks(true);
    jwk = keys.find((key) => key.kid === header.kid);
  }
  if (!jwk) throw new Error('UNKNOWN_SIGNING_KEY');

  const publicKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const verified = await crypto.subtle.verify(
    { name: 'RSASSA-PKCS1-v1_5' },
    publicKey,
    base64UrlToBytes(segments[2]),
    encoder.encode(segments[0] + '.' + segments[1])
  );
  if (!verified) throw new Error('INVALID_TOKEN_SIGNATURE');

  const now = Math.floor(Date.now() / 1000);
  const expectedIssuer = 'https://securetoken.google.com/' + env.FIREBASE_PROJECT_ID;
  if (claims.aud !== env.FIREBASE_PROJECT_ID || claims.iss !== expectedIssuer) {
    throw new Error('TOKEN_PROJECT_MISMATCH');
  }
  if (!Number.isFinite(claims.exp) || claims.exp <= now) throw new Error('TOKEN_EXPIRED');
  if (!Number.isFinite(claims.iat) || claims.iat > now + 60) throw new Error('TOKEN_TIME_INVALID');

  const tokenEmail = String(claims.email || '').trim().toLowerCase();
  const adminEmail = String(env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!tokenEmail || tokenEmail !== adminEmail || claims.email_verified !== true) {
    throw new Error('ADMIN_ONLY');
  }
}

async function cloudinarySignature(params, apiSecret) {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => key + '=' + String(params[key]))
    .join('&');
  const digest = await crypto.subtle.digest('SHA-1', encoder.encode(serialized + apiSecret));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function responseJson(body, status, origin, env) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  if (origin && allowedOrigins(env).includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function cloudinaryConfigIsReady(env) {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

async function signUpload(env) {
  if (!cloudinaryConfigIsReady(env)) throw new Error('CLOUDINARY_NOT_CONFIGURED');
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = {
    overwrite: 'false',
    public_id: 'wathiq_shop_products/product-' + crypto.randomUUID(),
    timestamp,
  };
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    params,
    signature: await cloudinarySignature(params, env.CLOUDINARY_API_SECRET),
  };
}

async function deleteUpload(body, env) {
  if (!cloudinaryConfigIsReady(env)) throw new Error('CLOUDINARY_NOT_CONFIGURED');
  const publicId = String(body?.publicId || '');
  if (!/^wathiq_shop_products\/product-[0-9a-f-]{36}$/i.test(publicId)) {
    throw new Error('INVALID_ASSET_ID');
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { invalidate: 'true', public_id: publicId, timestamp };
  const signature = await cloudinarySignature(params, env.CLOUDINARY_API_SECRET);
  const formData = new FormData();
  Object.entries(params).forEach(([key, value]) => formData.append(key, value));
  formData.append('api_key', env.CLOUDINARY_API_KEY);
  formData.append('signature', signature);

  const response = await fetch(
    'https://api.cloudinary.com/v1_1/' + encodeURIComponent(env.CLOUDINARY_CLOUD_NAME) + '/image/destroy',
    { method: 'POST', body: formData }
  );
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !['ok', 'not found'].includes(result.result)) {
    throw new Error('CLOUDINARY_DELETE_FAILED');
  }
  return { deleted: result.result === 'ok' };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const origins = allowedOrigins(env);

    if (origin && !origins.includes(origin)) {
      return responseJson({ error: 'ORIGIN_NOT_ALLOWED' }, 403, '', env);
    }

    if (request.method === 'OPTIONS') {
      const headers = new Headers({
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin',
      });
      if (origin) headers.set('Access-Control-Allow-Origin', origin);
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') {
      return responseJson({ ok: true, service: 'wathiq-cloudinary-signer' }, 200, origin, env);
    }
    if (request.method !== 'POST' || !['/sign', '/delete'].includes(url.pathname)) {
      return responseJson({ error: 'NOT_FOUND' }, 404, origin, env);
    }

    try {
      await verifyFirebaseAdminToken(request, env);
      if (url.pathname === '/sign') {
        return responseJson(await signUpload(env), 200, origin, env);
      }

      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object') {
        return responseJson({ error: 'INVALID_REQUEST' }, 400, origin, env);
      }
      return responseJson(await deleteUpload(body, env), 200, origin, env);
    } catch (error) {
      const message = String(error?.message || 'REQUEST_FAILED');
      const authErrors = new Set([
        'AUTH_REQUIRED', 'INVALID_TOKEN', 'INVALID_TOKEN_ALGORITHM', 'FIREBASE_KEY_LOOKUP_FAILED',
        'FIREBASE_KEYS_INVALID', 'UNKNOWN_SIGNING_KEY', 'INVALID_TOKEN_SIGNATURE',
        'TOKEN_PROJECT_MISMATCH', 'TOKEN_EXPIRED', 'TOKEN_TIME_INVALID', 'ADMIN_ONLY',
      ]);
      const clientErrors = new Set(['INVALID_ASSET_ID', 'INVALID_REQUEST']);
      const status = authErrors.has(message) ? 401
        : clientErrors.has(message) ? 400
          : message === 'CLOUDINARY_NOT_CONFIGURED' ? 503 : 502;
      return responseJson({
        error: status === 401 ? 'UNAUTHORIZED'
          : status === 400 ? 'INVALID_REQUEST'
            : 'IMAGE_SERVICE_UNAVAILABLE',
      }, status, origin, env);
    }
  },
};
