import crypto from "node:crypto";
import { sql } from "@/lib/db";

function hashKey(value) {
  return crypto.createHash("sha256").update(String(value || "unknown")).digest("hex");
}

export function requestClientKey(request, extra = "") {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  return `${address}:${String(extra).trim().toLowerCase()}`;
}

export async function enforceRateLimit({ scope, key, limit, windowSeconds }) {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucketStart = new Date(Math.floor(now / windowMs) * windowMs);
  const keyHash = hashKey(key);

  const [entry] = await sql`
    insert into request_rate_limits (scope, key_hash, bucket_start, request_count)
    values (${scope}, ${keyHash}, ${bucketStart}, 1)
    on conflict (scope, key_hash, bucket_start)
    do update set request_count = request_rate_limits.request_count + 1, updated_at = now()
    returning request_count as "requestCount"
  `;

  return {
    allowed: entry.requestCount <= limit,
    remaining: Math.max(0, limit - entry.requestCount),
    retryAfter: Math.max(1, Math.ceil((bucketStart.getTime() + windowMs - now) / 1000))
  };
}

export function rateLimitResponse(NextResponse, result) {
  return NextResponse.json(
    { error: "Too many requests. Please wait and try again." },
    { status: 429, headers: { "Retry-After": String(result.retryAfter) } }
  );
}
