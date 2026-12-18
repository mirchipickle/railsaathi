/**
 * Privacy-Conscious Usability Metrics & Session Continuity for RailSaathi V2
 *
 * Tracks task completion, duration, error count, and decision outcome
 * in-memory / sessionStorage without ever storing raw PNR numbers or PII.
 */

import type { TravelConstraints } from "./decisionEngine";
import type { DataMode } from "./railwayData";
import type { ChatLanguage, JourneyStep } from "./webChatEngine";

export type DecisionOutcome =
  | "in_progress"
  | "selected_alternative"
  | "kept_original"
  | "abandoned";

export interface UsabilityMetrics {
  sessionStartedAt: number;
  taskCompletedAt: number | null;
  errorCount: number;
  decisionOutcome: DecisionOutcome;
}

export interface PersistedSession {
  language: ChatLanguage | null;
  mode: DataMode;
  journeyStep: JourneyStep;
  constraints: TravelConstraints;
  metrics: UsabilityMetrics;
}

const SESSION_KEY = "railsaathi_v2_session";

export function createInitialMetrics(now = Date.now()): UsabilityMetrics {
  return {
    sessionStartedAt: now,
    taskCompletedAt: null,
    errorCount: 0,
    decisionOutcome: "in_progress",
  };
}

export function getTaskDurationSeconds(
  metrics: UsabilityMetrics,
  now = Date.now()
): number {
  const end = metrics.taskCompletedAt ?? now;
  return Math.max(0, Math.round((end - metrics.sessionStartedAt) / 1000));
}

export function saveSessionState(session: PersistedSession): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function loadSessionState(): PersistedSession | null {
  if (typeof window === "undefined" || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedSession;
  } catch {
    return null;
  }
}

export function clearSessionState(): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}
