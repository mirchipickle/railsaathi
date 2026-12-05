import twilio from "twilio";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postWhatsapp } from "@/app/api/whatsapp/route";
import { ENGLISH_RESPONSE, WELCOME_MESSAGE } from "@/lib/chatbot";
import {
  createWhatsAppTwimlResponse,
  resolveWebhookUrl,
  validateTwilioSignature,
} from "@/lib/twilio";

// Synthetic test-only token (never a real credential)
const TEST_AUTH_TOKEN = "test_only_twilio_auth_token_000000";
const PUBLIC_WEBHOOK_URL = "https://example.test/api/whatsapp";

function buildSignedWebhookRequest(
  params: Record<string, string>,
  options?: {
    signatureOverride?: string | null;
    requestUrl?: string;
    authTokenForSigning?: string;
  }
): Request {
  const url = options?.requestUrl ?? PUBLIC_WEBHOOK_URL;
  const formBody = new URLSearchParams(params).toString();
  const signature =
    options?.signatureOverride !== undefined
      ? options.signatureOverride
      : twilio.getExpectedTwilioSignature(
          options?.authTokenForSigning ?? TEST_AUTH_TOKEN,
          PUBLIC_WEBHOOK_URL,
          params
        );

  const headers = new Headers({
    "Content-Type": "application/x-www-form-urlencoded",
  });
  if (signature !== null) {
    headers.set("x-twilio-signature", signature);
  }

  return new Request(url, {
    method: "POST",
    headers,
    body: formBody,
  });
}

describe("Health-check endpoint (/api/health)", () => {
  it("returns 200 OK JSON without sensitive information", async () => {
    const response = await getHealth();
    expect(response.status).toBe(200);

    const payload = await response.json();
    expect(payload.status).toBe("ok");
    expect(payload.service).toBe("RailSaathi");
    expect(payload.version).toBe("0.1.0");
    expect(payload.prototype).toBe(true);
    expect(typeof payload.timestamp).toBe("string");

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain("TWILIO_");
    expect(serialized).not.toContain(TEST_AUTH_TOKEN);
  });
});

describe("Twilio helpers & TwiML generation", () => {
  it("generates valid TwiML MessagingResponse XML", () => {
    const twiml = createWhatsAppTwimlResponse("Hello from RailSaathi");
    expect(twiml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(twiml).toContain("<Response><Message>Hello from RailSaathi</Message></Response>");
  });

  it("resolves public webhook URL from APP_BASE_URL", () => {
    expect(
      resolveWebhookUrl(
        "http://localhost:3000/api/whatsapp?foo=bar",
        "https://railsaathi.vercel.app/"
      )
    ).toBe("https://railsaathi.vercel.app/api/whatsapp?foo=bar");
  });

  it("accepts valid signatures and rejects invalid or missing inputs", () => {
    const params = { Body: "Hi", From: "whatsapp:+919999999999" };
    const validSignature = twilio.getExpectedTwilioSignature(
      TEST_AUTH_TOKEN,
      PUBLIC_WEBHOOK_URL,
      params
    );

    expect(
      validateTwilioSignature({
        authToken: TEST_AUTH_TOKEN,
        signature: validSignature,
        url: PUBLIC_WEBHOOK_URL,
        params,
      })
    ).toBe(true);

    expect(
      validateTwilioSignature({
        authToken: TEST_AUTH_TOKEN,
        signature: "invalid_signature",
        url: PUBLIC_WEBHOOK_URL,
        params,
      })
    ).toBe(false);

    expect(
      validateTwilioSignature({
        authToken: undefined,
        signature: validSignature,
        url: PUBLIC_WEBHOOK_URL,
        params,
      })
    ).toBe(false);
  });
});

describe("WhatsApp webhook endpoint (/api/whatsapp)", () => {
  const originalAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const originalBaseUrl = process.env.APP_BASE_URL;

  beforeEach(() => {
    process.env.TWILIO_AUTH_TOKEN = TEST_AUTH_TOKEN;
    process.env.APP_BASE_URL = "https://example.test";
  });

  afterEach(() => {
    process.env.TWILIO_AUTH_TOKEN = originalAuthToken;
    process.env.APP_BASE_URL = originalBaseUrl;
  });

  it("returns 200 TwiML with welcome message for a validly signed Hi request", async () => {
    const request = buildSignedWebhookRequest(
      { Body: "Hi", From: "whatsapp:+919999999999" },
      { requestUrl: "http://localhost:3000/api/whatsapp" }
    );

    const response = await postWhatsapp(request);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/xml");

    const xml = await response.text();
    expect(xml).toContain("<Response><Message>");
    expect(xml).toContain(WELCOME_MESSAGE);
  });

  it("returns 200 TwiML with English response for a validly signed '1' request", async () => {
    const request = buildSignedWebhookRequest({
      Body: "1",
      From: "whatsapp:+919999999999",
    });

    const response = await postWhatsapp(request);
    expect(response.status).toBe(200);

    const xml = await response.text();
    expect(xml).toContain(ENGLISH_RESPONSE);
  });

  it("rejects requests with an invalid Twilio signature (403)", async () => {
    const request = buildSignedWebhookRequest(
      { Body: "Hi", From: "whatsapp:+919999999999" },
      { signatureOverride: "forged-signature-value" }
    );

    const response = await postWhatsapp(request);
    expect(response.status).toBe(403);
  });

  it("rejects requests missing the x-twilio-signature header (403)", async () => {
    const request = buildSignedWebhookRequest(
      { Body: "Hi", From: "whatsapp:+919999999999" },
      { signatureOverride: null }
    );

    const response = await postWhatsapp(request);
    expect(response.status).toBe(403);
  });

  it("fails closed with 500 when TWILIO_AUTH_TOKEN is missing", async () => {
    delete process.env.TWILIO_AUTH_TOKEN;

    const request = buildSignedWebhookRequest({
      Body: "Hi",
      From: "whatsapp:+919999999999",
    });

    const response = await postWhatsapp(request);
    expect(response.status).toBe(500);
  });
});
