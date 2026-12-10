import { NextResponse } from "next/server";
import {
  buildSessionSetCookieHeader,
  createNewSession,
  extractSessionIdFromCookieHeader,
  isHttpsRequest,
} from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import {
  createDefaultAlternativePreferences,
  createInitialChatState,
  type ChatState,
} from "@/lib/webChatEngine";

export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  const existingId = extractSessionIdFromCookieHeader(
    request.headers.get("cookie")
  );
  let sessionId = existingId;
  let newCookieHeader: string | null = null;

  if (!sessionId) {
    const created = createNewSession();
    sessionId = created.sessionId;
    newCookieHeader = buildSessionSetCookieHeader(
      created.signedCookie,
      isHttpsRequest(request)
    );
  }

  let savedState: ChatState | null = null;
  let persisted = false;

  const supabase = getSupabaseAdminClient();
  if (supabase && existingId) {
    try {
      const { data, error } = await supabase
        .from("user_sessions")
        .select(
          "language, active_pnr, chat_step, alternative_prefs, reminder_minutes"
        )
        .eq("session_id", existingId)
        .maybeSingle();

      if (!error && data) {
        persisted = true;
        savedState = {
          step: (data.chat_step as ChatState["step"]) ?? "awaiting_language",
          language: (data.language as ChatState["language"]) ?? null,
          activePnr: data.active_pnr ?? null,
          previousStep: null,
          alternativePrefs: {
            ...createDefaultAlternativePreferences(),
            ...((data.alternative_prefs as Partial<
              ChatState["alternativePrefs"]
            >) ?? {}),
          },
          reminderMinutes:
            data.reminder_minutes === 15 || data.reminder_minutes === 30
              ? data.reminder_minutes
              : null,
        };
      }
    } catch {
      // Graceful fallback when Supabase tables are not yet seeded/migrated.
    }
  }

  const response = NextResponse.json(
    {
      sessionId,
      persisted,
      state: savedState ?? createInitialChatState(),
    },
    { status: 200 }
  );

  if (newCookieHeader) {
    response.headers.set("Set-Cookie", newCookieHeader);
  }
  return response;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const existingId = extractSessionIdFromCookieHeader(
      request.headers.get("cookie")
    );
    let sessionId = existingId;
    let newCookieHeader: string | null = null;

    if (!sessionId) {
      const created = createNewSession();
      sessionId = created.sessionId;
      newCookieHeader = buildSessionSetCookieHeader(
        created.signedCookie,
        isHttpsRequest(request)
      );
    }

    const body = (await request.json()) as { state?: Partial<ChatState> };
    const st = body.state;
    if (!st) {
      return NextResponse.json(
        { error: "Missing session state payload." },
        { status: 400 }
      );
    }

    let persisted = false;
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { error } = await supabase.from("user_sessions").upsert(
          {
            session_id: sessionId,
            language: st.language ?? null,
            active_pnr: st.activePnr ?? null,
            chat_step: st.step ?? "awaiting_language",
            alternative_prefs:
              st.alternativePrefs ?? createDefaultAlternativePreferences(),
            reminder_minutes: st.reminderMinutes ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "session_id" }
        );
        if (!error) {
          persisted = true;
        }
      } catch {
        // Non-fatal fallback if DB table isn't initialized yet.
      }
    }

    const response = NextResponse.json(
      { sessionId, persisted },
      { status: 200 }
    );
    if (newCookieHeader) {
      response.headers.set("Set-Cookie", newCookieHeader);
    }
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to save session state." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const existingId = extractSessionIdFromCookieHeader(
    request.headers.get("cookie")
  );
  const supabase = getSupabaseAdminClient();

  if (supabase && existingId) {
    try {
      await supabase
        .from("user_sessions")
        .upsert(
          {
            session_id: existingId,
            language: null,
            active_pnr: null,
            chat_step: "awaiting_language",
            alternative_prefs: createDefaultAlternativePreferences(),
            reminder_minutes: null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "session_id" }
        );
    } catch {
      // Non-fatal fallback
    }
  }

  return NextResponse.json({ reset: true }, { status: 200 });
}
