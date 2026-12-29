/** Remembers that this phone has checked in, so a refresh doesn't ask (and log the guest) twice. Stores no details. */

const STORAGE_KEY = 'highness-qr-checked-in-until';
const VISIT_MS = 3 * 60 * 60 * 1000;

export function hasCheckedIn(): boolean {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) > Date.now();
  } catch {
    return false; // storage blocked: ask again
  }
}

export function rememberCheckIn(): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now() + VISIT_MS));
  } catch {
    // Storage blocked (private browsing): the menu still opens, a refresh just asks again.
  }
}
