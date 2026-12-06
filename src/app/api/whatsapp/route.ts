/**
 * INACTIVE FOR PHASE 1 WEB PROTOTYPE:
 * Preserved legacy Twilio WhatsApp webhook endpoint.
 * The standalone RailSaathi web prototype uses /chat and does not require
 * Twilio credentials or external messaging providers.
 */
import { getChatbotReply } from "@/lib/chatbot";
import {
  createWhatsAppTwimlResponse,
  resolveWebhookUrl,
  validateTwilioSignature,
} from "@/lib/twilio";

export const runtime = "nodejs";

/**
 * Parses URL-encoded form parameters submitted by Twilio WhatsApp webhooks.
 */
function parseFormBody(rawBody: string): Record<string, string> {
  const searchParams = new URLSearchParams(rawBody);
  const params: Record<string, string> = {};

  for (const [key, value] of searchParams.entries()) {
    params[key] = value;
  }

  return params;
}

export async function POST(request: Request): Promise<Response> {
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!authToken) {
    console.error("TWILIO_AUTH_TOKEN is not configured.");
    return Response.json(
      { error: "Webhook authentication is not configured." },
      { status: 500 }
    );
  }

  const signature = request.headers.get("x-twilio-signature");
  if (!signature) {
    return Response.json(
      { error: "Unauthorized: missing Twilio signature." },
      { status: 403 }
    );
  }

  const rawBody = await request.text();
  const params = parseFormBody(rawBody);
  const webhookUrl = resolveWebhookUrl(request.url, process.env.APP_BASE_URL);

  const isValid = validateTwilioSignature({
    authToken,
    signature,
    url: webhookUrl,
    params,
  });

  if (!isValid) {
    return Response.json(
      { error: "Unauthorized: invalid Twilio signature." },
      { status: 403 }
    );
  }

  const incomingBody = params.Body ?? "";
  const replyText = getChatbotReply(incomingBody);
  const twiml = createWhatsAppTwimlResponse(replyText);

  return new Response(twiml, {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
    },
  });
}
