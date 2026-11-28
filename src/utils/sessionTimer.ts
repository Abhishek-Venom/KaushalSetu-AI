export const SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes
export const SESSION_DURATION_SECONDS = 30 * 60;
export const SESSION_WARNING_SECONDS = 2 * 60; // Final 2 minutes: steady red light
export const SESSION_CRITICAL_SECONDS = 1 * 60; // Final 1 minute: blinking red light

export type SessionTimerUrgency = 'normal' | 'warning' | 'critical';

/**
 * Computes remaining whole seconds until `expiresAtMs`, clamped at >= 0.
 */
export function computeRemainingSeconds(expiresAtMs: number | null | undefined, nowMs: number = Date.now()): number {
  if (!expiresAtMs || !Number.isFinite(expiresAtMs)) {
    return 0;
  }
  const diffMs = expiresAtMs - nowMs;
  if (diffMs <= 0) {
    return 0;
  }
  return Math.min(SESSION_DURATION_SECONDS, Math.ceil(diffMs / 1000));
}

/**
 * Formats seconds as MM:SS (e.g. 1800 -> "30:00", 65 -> "01:05", 0 -> "00:00").
 */
export function formatSessionCountdown(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Classifies timer urgency for top-right red light & final-minute blinking red light:
 * - 'critical' (<= 60s): last minute -> blinking red light
 * - 'warning'  (<= 120s and > 60s): final 2 minutes -> steady red light
 * - 'normal'   (> 120s or 0): normal active session indicator
 */
export function getSessionTimerUrgency(remainingSeconds: number): SessionTimerUrgency {
  if (!Number.isFinite(remainingSeconds) || remainingSeconds <= 0) {
    return 'normal';
  }
  if (remainingSeconds <= SESSION_CRITICAL_SECONDS) {
    return 'critical';
  }
  if (remainingSeconds <= SESSION_WARNING_SECONDS) {
    return 'warning';
  }
  return 'normal';
}

/**
 * Returns true during the final 2 minutes (red light state) before automatic logout.
 */
export function isSessionWarning(remainingSeconds: number): boolean {
  return remainingSeconds > 0 && remainingSeconds <= SESSION_WARNING_SECONDS;
}
