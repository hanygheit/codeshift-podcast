import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

export const HOST_PIN_NOT_CONFIGURED =
  "Host PIN is not configured. Set HOST_ADMIN_PIN in Lovable Cloud → Secrets.";
export const ADMIN_COOKIE_NAME = "codeshift_poll_admin";
const cookieAge = 12 * 60 * 60;

export class HostSessionConnectionError extends Error {
  constructor() {
    super(
      "Host sessions need the deployment's server-side Supabase connection. Set SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
}

function hostSessionKey(pin: string): Buffer {
  const serverKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!serverKey?.trim()) throw new HostSessionConnectionError();
  return createHmac("sha256", serverKey).update("codeshift:host-session:v1\0").update(pin).digest();
}

export function getHostPin(): string | null {
  const pin = process.env["HOST_ADMIN_PIN"];
  return pin && pin.length >= 4 && !/[^0-9]/.test(pin) ? pin : null;
}

export function hostPinMatches(supplied: unknown, pin: string): boolean {
  return timingSafeEqual(
    createHash("sha256")
      .update(typeof supplied === "string" ? supplied : "")
      .digest(),
    createHash("sha256").update(pin).digest(),
  );
}

export function hostSessionAuthorized(request: Request, pin: string): boolean {
  const key = hostSessionKey(pin);
  const cookie = request.headers
    .get("cookie")
    ?.match(new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE_NAME}=([^;]+)`))?.[1];
  const parts = cookie?.split(".");
  if (!parts || parts.length !== 2) return false;
  const [expires = "", signature = ""] = parts;
  const deadline = Number(expires);
  if (
    !/^[0-9]+$/.test(expires) ||
    !Number.isSafeInteger(deadline) ||
    deadline <= Date.now() ||
    deadline > Date.now() + cookieAge * 1000 ||
    !/^[0-9a-f]{64}$/.test(signature)
  )
    return false;
  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    createHmac("sha256", key).update(expires).digest(),
  );
}

export function hostSessionCookie(pin: string): string {
  const expires = String(Date.now() + cookieAge * 1000);
  const signature = createHmac("sha256", hostSessionKey(pin)).update(expires).digest("hex");
  return `${ADMIN_COOKIE_NAME}=${expires}.${signature}; Path=/; Max-Age=${cookieAge}; HttpOnly; Secure; SameSite=Strict`;
}

export function clearHostSessionCookie(): string {
  return `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
}

/** Headers must be overwritten by the deployment's trusted reverse proxy. */
export function hostClientHash(request: Request, secret: string): string {
  const address = (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0] ??
    ""
  ).trim();
  let normalized = "missing-ip";
  if (isIP(address) === 4) normalized = address;
  if (isIP(address) === 6 && !address.includes("%")) {
    normalized = new URL(`http://[${address}]/`).hostname.slice(1, -1);
    const mapped = normalized.match(/^::ffff:([0-9a-f]+):([0-9a-f]+)$/);
    if (mapped) {
      const high = parseInt(mapped[1]!, 16);
      const low = parseInt(mapped[2]!, 16);
      normalized = `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
    }
  }
  return createHmac("sha256", secret).update(`host-login:${normalized}`).digest("hex");
}
