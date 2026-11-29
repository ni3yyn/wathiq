import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const SUPABASE_URL =
  Deno.env.get("SUPABASE_URL") ||
  "https://dvztflgwbadqytpewtmu.supabase.co";
const encoder = new TextEncoder();

async function verifyShopAdmin(request: Request): Promise<void> {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\\s+(.+)$/i);
  if (!match) throw new Error("AUTH_REQUIRED");

  const token = match[1];
  const apiKey =
    request.headers.get("apikey") ||
    Deno.env.get("SUPABASE_ANON_KEY") ||
    Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
    "";

  if (!apiKey) throw new Error("SUPABASE_AUTH_UNAVAILABLE");

  const userClient = createClient(SUPABASE_URL, apiKey, {
    global: {
      headers: { Authorization: "Bearer " + token },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  const { data: userData, error: userError } =
    await userClient.auth.getUser(token);
  if (userError || !userData?.user) throw new Error("AUTH_REQUIRED");

  const { data: isShopAdmin, error: adminError } =
    await userClient.rpc("is_shop_admin");
  if (adminError) throw new Error("ADMIN_CHECK_FAILED");
  if (isShopAdmin !== true) throw new Error("ADMIN_ONLY");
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
  if (!/^wathiq_shop_products\\/product-[0-9a-f-]{36}$/i.test(publicId)) {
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

const ALLOWED_ORIGINS = new Set([
  "https://wathiq.web.app",
  "https://wathiq-site.web.app",
  "http://localhost:5173",
]);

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

  const pathname = new URL(request.url).pathname.replace(/\\/+$/, "");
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
    await verifyShopAdmin(request);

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
      "ADMIN_ONLY",
    ]);
    const clientErrors = new Set(["INVALID_ASSET_ID", "INVALID_REQUEST"]);
    const status = authErrors.has(message)
      ? 401
      : clientErrors.has(message)
      ? 400
      : message === "CLOUDINARY_NOT_CONFIGURED" ||
          message === "SUPABASE_AUTH_UNAVAILABLE" ||
          message === "ADMIN_CHECK_FAILED"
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
