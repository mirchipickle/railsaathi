import { describe, expect, it } from "vitest";
import {
  SESSION_COOKIE_NAME,
  buildSessionSetCookieHeader,
  createNewSession,
  extractSessionIdFromCookieHeader,
  verifySignedSessionToken,
} from "@/lib/session";

describe("Signed session ownership helper", () => {
  it("creates and verifies signed session tokens", () => {
    const { sessionId, signedCookie } = createNewSession();
    expect(verifySignedSessionToken(signedCookie)).toBe(sessionId);

    const header = buildSessionSetCookieHeader(signedCookie);
    expect(header).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(header).toContain("HttpOnly");
    expect(header).toContain("SameSite=Lax");

    const extracted = extractSessionIdFromCookieHeader(
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedCookie)}`
    );
    expect(extracted).toBe(sessionId);
  });

  it("rejects tampered or malformed session cookies", () => {
    const { signedCookie } = createNewSession();
    const tampered = `00000000-0000-0000-0000-000000000000.${signedCookie.split(".")[1]}`;
    expect(verifySignedSessionToken(tampered)).toBeNull();
    expect(verifySignedSessionToken("invalid")).toBeNull();
    expect(extractSessionIdFromCookieHeader("other=123")).toBeNull();
  });
});
