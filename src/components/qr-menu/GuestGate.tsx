import { useState, type FormEvent } from 'react';
import burger from '../../assets/photos/sunlit-cutout.webp';
import stamp from '../../assets/deco/stamp-purple.svg';
import wordmark from '../../assets/brand/wordmark-purple.svg';
import { Halftone } from '../ui/Halftone';
import { validateGuest, type Guest, type GuestErrors } from '../../lib/guest';
import './guest-gate.css';

const SAVE_ERROR = "We couldn't save your details. Check your connection and try again, or ask our team for help.";
// Must outlast SHEET_TIMEOUT_MS in api/guest.ts.
const SAVE_TIMEOUT_MS = 30_000;

async function saveGuest(guest: Guest): Promise<void> {
  const response = await fetch('/api/guest', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(guest),
    signal: AbortSignal.timeout?.(SAVE_TIMEOUT_MS), // missing before Safari 16: save without a timeout
  });
  if (!response.ok) throw new Error(`Guest save failed with ${response.status}`);
}

export function GuestGate({ onCheckedIn }: { onCheckedIn: () => void }) {
  const [errors, setErrors] = useState<GuestErrors>({});
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const form = event.currentTarget;
    const result = validateGuest(Object.fromEntries(new FormData(form)));
    setErrors(result.errors);
    setSaveError('');
    if (!result.guest) {
      const firstInvalid = result.errors.name ? 'name' : 'phone';
      form.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSaving(true);
    try {
      await saveGuest(result.guest);
      onCheckedIn();
    } catch {
      setSaveError(SAVE_ERROR);
      setIsSaving(false);
    }
  }

  return (
    <main className="guest-gate grain">
      <Halftone tone="orange" className="guest-gate__halftone" />
      <img className="guest-gate__wordmark" src={wordmark} alt="Highness" />
      <h1 className="disp guest-gate__title">
        Hungry?
        <span className="outline outline--purple">Same.</span>
      </h1>
      <div className="guest-gate__visual" aria-hidden="true">
        <img className="guest-gate__burger" src={burger} alt="" width={1300} height={834} fetchPriority="high" />
        <img className="guest-gate__stamp ink" src={stamp} alt="" />
      </div>

      <form className="guest-gate__card" onSubmit={handleSubmit} noValidate>
        <p className="whisper guest-gate__lede">Tell us who you are and the menu is yours.</p>

        <div className="guest-gate__field">
          <label htmlFor="guest-name">Name</label>
          <input
            id="guest-name"
            name="name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            maxLength={60}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'guest-name-error' : undefined}
          />
          {errors.name && (
            <p id="guest-name-error" className="guest-gate__error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="guest-gate__field">
          <label htmlFor="guest-phone">Phone number</label>
          <input
            id="guest-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            enterKeyHint="go"
            maxLength={24}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'guest-phone-error guest-privacy' : 'guest-privacy'}
          />
          {errors.phone && (
            <p id="guest-phone-error" className="guest-gate__error">
              {errors.phone}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--purple guest-gate__submit" aria-disabled={isSaving}>
          {isSaving ? 'Opening menu…' : 'View menu'}
        </button>
        <p className="guest-gate__error guest-gate__error--save" role="alert">
          {saveError}
        </p>
        <p id="guest-privacy" className="guest-gate__privacy">
          Used for billing only.
        </p>
      </form>
    </main>
  );
}
