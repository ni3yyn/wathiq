import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const FIREBASE_PROJECT_ID = "whatheeq";
const ADMIN_EMAIL = "ni3yyn@gmail.com";
const GOOGLE_SECURE_TOKEN_JWKS =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const ALLOWED_ORIGINS = new Set([
  "https://wathiq.web.app",
  "https://wathiq-site.web.app",
  "http://localhost:5173",
]);
const encoder = new TextEncoder();

type FirebaseJwk = JsonWebKey & { kid?: string };

let cachedJwks: FirebaseJwk[] | null = null;
let cachedJwksAt = 0;

function base64UrlToBytes(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJwtSegment(value: string): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
}

async function loadJwks(force = false): Promise<FirebaseJwk[]> {
  if (!force && cachedJwks && Date.now() - cachedJwksAt < 60 * 60 * 1000) {
    return cachedJwks;
  }

  const response = await fetch(GOOGLE_SECURE_TOKEN_JWKS, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("FIREBASE_KEY_LOOKUP_FAILED");

  const payload = await response.json();
  if (!Array.isArray(payload.keys) || payload.keys.length === 0) {
    throw new Error("FIREBASE_KEYS_INVALID");
  }

  cachedJwks = payload.keys as FirebaseJwk[];
  cachedJwksAt = Date.now();
  return cachedJwks;
}

async function verifyFirebaseAdminToken(request: Request): Promise<void> {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error("AUTH_REQUIRED");

  const segments = match[1].split(".");
  if (segments.length !== 3) throw new Error("INVALID_TOKEN");

  let header: Record<string, unknown>;
  let claims: Record<string, unknown>;
  try {
    header = decodeJwtSegment(segments[0]);
    claims = decodeJwtSegment(segments[1]);
  } catch {
    throw new Error("INVALID_TOKEN");
  }

  if (header.alg !== "RS256" || typeof header.kid !== "string") {
    throw new Error("INVALID_TOKEN_ALGORITHM");
  }

  let keys = await loadJwks();
  let jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) {
    keys = await loadJwks(true);
    jwk = keys.find((key) => key.kid === header.kid);
  }
  if (!jwk) throw new Error("UNKNOWN_SIGNING_KEY");

  const publicKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const verified = await crypto.subtle.verify(
    { name: "RSASSA-PKCS1-v1_5" },
    publicKey,
    base64UrlToBytes(segments[2]),
    encoder.encode(segments[0] + "." + segments[1]),
  );
  if (!verified) throw new Error("INVALID_TOKEN_SIGNATURE");

  const now = Math.floor(Date.now() / 1000);
  const expectedIssuer = "https://securetoken.google.com/" + FIREBASE_PROJECT_ID;
  if (claims.aud !== FIREBASE_PROJECT_ID || claims.iss !== expectedIssuer) {
    throw new Error("TOKEN_PROJECT_MISMATCH");
  }
  if (typeof claims.exp !== "number" || claims.exp <= now) {
    throw new Error("TOKEN_EXPIRED");
  }
  if (typeof claims.iat !== "number" || claims.iat > now + 60) {
    throw new Error("TOKEN_TIME_INVALID");
  }
  if (typeof claims.sub !== "string" || !claims.sub.trim()) {
    throw new Error("TOKEN_SUBJECT_INVALID");
  }

  const tokenEmail = String(claims.email || "").trim().toLowerCase();
  if (
    !tokenEmail ||
    tokenEmail !== ADMIN_EMAIL ||
    claims.email_verified !== true
  ) {
    throw new Error("ADMIN_ONLY");
  }
}

function cloudinaryConfig() {
  const cloudName = Deno.env.get("CLOUDINARY_CLOUD_NAME") || "";
  const apiKey = Deno.env.get("CLOUDINARY_API_KEY") || "";
  const apiSecret = Deno.env.get("CLOUDINARY_API_SECRET") || "";
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }
  return { cloudName, apiKey, apiSecret };
}

async function cloudinarySignature(
  params: Record<string, string>,
  apiSecret: string,
): Promise<string> {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => key + "=" + String(params[key]))
    .join("&");
  const digest = await crypto.subtle.digest(
    "SHA-1",
    encoder.encode(serialized + apiSecret),
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function signUpload() {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = {
    overwrite: "false",
    public_id: "wathiq_shop_products/product-" + crypto.randomUUID(),
    timestamp,
  };
  return {
    cloudName,
    apiKey,
    timestamp,
    params,
    signature: await cloudinarySignature(params, apiSecret),
  };
}

async function deleteUpload(body: unknown) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const publicId = String(
    body && typeof body === "object" && "publicId" in body
      ? (body as { publicId?: unknown }).publicId || ""
      : "",
  );
  if (!/^wathiq_shop_products\/product-[0-9a-f-]{36}$/i.test(publicId)) {
    throw new Error("INVALID_ASSET_ID");
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { invalidate: "true", public_id: publicId, timestamp };
  const signature = await cloudinarySignature(params, apiSecret);
  const formData = new FormData();
  Object.entries(params).forEach(([key, value]) => formData.append(key, value));
  formData.append("api_key", apiKey);
  formData.append("signature", signature);

  const response = await fetch(
    "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloudName) +
      "/image/destroy",
    { method: "POST", body: formData },
  );
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !["ok", "not found"].includes(result.result)) {
    throw new Error("CLOUDINARY_DELETE_FAILED");
  }
  return { deleted: result.result === "ok" };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  origin: string,
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return jsonResponse({ error: "ORIGIN_NOT_ALLOWED" }, 403, "");
  }

  if (request.method === "OPTIONS") {
    const headers = new Headers({
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    });
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    return new Response(null, { status: 204, headers });
  }

  const pathname = new URL(request.url).pathname.replace(/\/+$/, "");
  const action = pathname.split("/").filter(Boolean).at(-1) || "";

  if (request.method === "GET" && action === "health") {
    return jsonResponse(
      { ok: true, service: "wathiq-cloudinary-signer" },
      200,
      origin,
    );
  }

  if (request.method !== "POST" || !["sign", "delete"].includes(action)) {
    return jsonResponse({ error: "NOT_FOUND" }, 404, origin);
  }

  try {
    await verifyFirebaseAdminToken(request);

    if (action === "sign") {
      return jsonResponse(await signUpload(), 200, origin);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonResponse({ error: "INVALID_REQUEST" }, 400, origin);
    }
    return jsonResponse(await deleteUpload(body), 200, origin);
  } catch (error) {
    const message = String((error as Error)?.message || "REQUEST_FAILED");
    const authErrors = new Set([
      "AUTH_REQUIRED",
      "INVALID_TOKEN",
      "INVALID_TOKEN_ALGORITHM",
      "FIREBASE_KEYS_INVALID",
      "UNKNOWN_SIGNING_KEY",
      "INVALID_TOKEN_SIGNATURE",
      "TOKEN_PROJECT_MISMATCH",
      "TOKEN_EXPIRED",
      "TOKEN_TIME_INVALID",
      "TOKEN_SUBJECT_INVALID",
      "ADMIN_ONLY",
    ]);
    const clientErrors = new Set(["INVALID_ASSET_ID", "INVALID_REQUEST"]);
    const status = authErrors.has(message)
      ? 401
      : clientErrors.has(message)
      ? 400
      : message === "CLOUDINARY_NOT_CONFIGURED"
      ? 503
      : message === "FIREBASE_KEY_LOOKUP_FAILED"
      ? 503
      : 502;

    return jsonResponse(
      {
        error: status === 401
          ? "UNAUTHORIZED"
          : status === 400
          ? "INVALID_REQUEST"
          : "IMAGE_SERVICE_UNAVAILABLE",
      },
      status,
      origin,
    );
  }
});
