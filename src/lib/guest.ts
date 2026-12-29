/** Name + phone rules for the QR menu, shared by the form (instant feedback) and api/guest.ts (enforcement). */

export interface Guest {
  name: string;
  phone: string;
}

export type GuestErrors = Partial<Record<keyof Guest, string>>;

export interface GuestValidation {
  guest: Guest | null;
  errors: GuestErrors;
}

const MAX_NAME_LENGTH = 60;
// Starts with a letter, so a name can never be read as a spreadsheet formula (=, +, -, @).
const NAME_PATTERN = /^\p{L}(?:[\p{L}\p{M} .'’-]|\u200c|\u200d)+$/u;
const PHONE_CHARACTERS = /^\+?[\d\s().-]+$/;
const INDIAN_MOBILE = /^(?:91|0)?([6-9]\d{9})$/;
const INTERNATIONAL_NUMBER = /^[1-9]\d{7,14}$/;

export function normalizeName(value: string): string | null {
  const name = value.trim().replace(/\s+/g, ' ');
  return name.length <= MAX_NAME_LENGTH && NAME_PATTERN.test(name) ? name : null;
}

/** Ten digits for Indian mobiles; "+<country code><number>" for everyone else. */
export function normalizePhone(value: string): string | null {
  const phone = value.trim();
  if (!PHONE_CHARACTERS.test(phone)) return null;

  const digits = phone.replace(/\D/g, '');
  const indianMobile = INDIAN_MOBILE.exec(digits);
  const isInternational = phone.startsWith('+') && !digits.startsWith('91');
  if (isInternational) return INTERNATIONAL_NUMBER.test(digits) ? `+${digits}` : null;
  return indianMobile ? indianMobile[1] : null;
}

export function validateGuest(input: unknown): GuestValidation {
  const fields = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const name = typeof fields.name === 'string' ? normalizeName(fields.name) : null;
  const phone = typeof fields.phone === 'string' ? normalizePhone(fields.phone) : null;

  if (name && phone) return { guest: { name, phone }, errors: {} };
  return {
    guest: null,
    errors: {
      ...(name ? {} : { name: 'Enter your name, letters only.' }),
      ...(phone ? {} : { phone: 'Enter a 10-digit mobile number.' }),
    },
  };
}
