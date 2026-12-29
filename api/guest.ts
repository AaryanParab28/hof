import { validateGuest, type Guest } from '../src/lib/guest.js';

/** Vercel Function: saves a QR-menu guest to the billing Google Sheet (see google-sheet/Code.gs). */

// Longer than a slow Apps Script run (cold start + 10s lock), so a saved entry isn't reported as failed.
const SHEET_TIMEOUT_MS = 25_000;

function fail(status: number, error: string): Response {
  return Response.json({ ok: false, error }, { status });
}

function isCrossSite(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('host') ?? new URL(request.url).host;
  return !URL.canParse(origin) || new URL(origin).host !== host;
}

async function saveToSheet(url: string, secret: string, guest: Guest): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...guest, secret }),
    signal: AbortSignal.timeout(SHEET_TIMEOUT_MS),
  });
  // Apps Script answers 200 even for its own error and sign-in pages, so only an explicit ok counts.
  const result = (await response.json()) as { ok?: boolean; error?: string };
  if (result.ok !== true) throw new Error(`Sheet refused the entry: ${result.error ?? 'unknown reason'}`);
}

export async function POST(request: Request): Promise<Response> {
  if (isCrossSite(request)) return fail(403, 'Forbidden');

  const { guest } = validateGuest(await request.json().catch(() => null));
  if (!guest) return fail(400, 'Check your name and phone number.');

  const { GUEST_SHEET_URL: url, GUEST_SHEET_SECRET: secret } = process.env;
  if (!url || !secret) {
    console.error('GUEST_SHEET_URL and GUEST_SHEET_SECRET must both be set');
    return fail(503, 'Not configured');
  }

  try {
    await saveToSheet(url, secret, guest);
    return Response.json({ ok: true });
  } catch (error) {
    // Logs the reason only, never the guest's details.
    console.error('Could not save guest:', error instanceof Error ? error.message : error);
    return fail(502, 'Could not save');
  }
}
