import twilio from "twilio";

export interface SignatureValidationInput {
  authToken: string | undefined;
  signature: string | null;
  url: string;
  params: Record<string, string>;
}

/**
 * Resolves the exact public webhook URL that Twilio signed against.
 * Uses APP_BASE_URL when configured so reverse proxies (Vercel, tunnels) do not
 * break signature verification with internal hostnames.
 */
export function resolveWebhookUrl(
  requestUrl: string,
  appBaseUrl?: string
): string {
  const trimmedBase = appBaseUrl?.trim();
  if (!trimmedBase) {
    return requestUrl;
  }

  const parsedRequest = new URL(requestUrl);
  const normalizedBase = trimmedBase.replace(/\/+$/, "");
  return `${normalizedBase}${parsedRequest.pathname}${parsedRequest.search}`;
}

/**
 * Validates an incoming Twilio webhook request signature.
 * Always fails closed when the auth token, signature, or URL is missing.
 */
export function validateTwilioSignature({
  authToken,
  signature,
  url,
  params,
}: SignatureValidationInput): boolean {
  if (!authToken || !signature || !url) {
    return false;
  }

  return twilio.validateRequest(authToken, signature, url, params);
}

/**
 * Builds a valid TwiML MessagingResponse XML string containing the reply text.
 */
export function createWhatsAppTwimlResponse(message: string): string {
  const twiml = new twilio.twiml.MessagingResponse();
  twiml.message(message);
  return twiml.toString();
}
