/**
 * Signed HTTP-only anonymous session cookies for RailSaathi.
 *
 * Validates session ownership server-side so one user cannot spoof or read
 * another user's tracked bookings or notifications.
 */
import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "rs_session";

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && !configured.includes("replace_with")) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return "railsaathi-local-dev-fallback-secret-only";
}

function signSessionId(sessionId: string): string {
  const hmac = crypto
    .createHmac("sha256", getSessionSecret())
    .update(sessionId)
    .digest("hex");
  return `${sessionId}.${hmac}`;
}

export function verifySignedSessionToken(
  token: string | undefined | null
): string | null {
  if (!token || !token.includes(".")) {
    return null;
  }
  const dotIdx = token.lastIndexOf(".");
  const sessionId = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^[a-zA-Z0-9-]{16,64}$/.test(sessionId) || !/^[0-9a-f]{64}$/.test(sig)) {
    return null;
  }

  const expectedToken = signSessionId(sessionId);
  const expectedSig = expectedToken.slice(expectedToken.lastIndexOf(".") + 1);

  const a = Buffer.from(sig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;

  return sessionId;
}

export function createNewSession(): { sessionId: string; signedCookie: string } {
  const sessionId = crypto.randomUUID();
  return {
    sessionId,
    signedCookie: signSessionId(sessionId),
  };
}

export function extractSessionIdFromCookieHeader(
  cookieHeader: string | null
): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      const value = decodeURIComponent(
        trimmed.slice(SESSION_COOKIE_NAME.length + 1)
      );
      return verifySignedSessionToken(value);
    }
  }
  return null;
}

export function buildSessionSetCookieHeader(
  signedToken: string,
  isHttps = false
): string {
  const flags = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${60 * 60 * 24 * 30}`,
  ];
  if (isHttps) {
    flags.push("Secure");
  }
  return flags.join("; ");
}

export function isHttpsRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) {
    return proto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.url.startsWith("https://");
}
