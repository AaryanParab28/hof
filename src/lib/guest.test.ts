import { assert, describe, test } from 'vitest';
import { normalizeName, normalizePhone, validateGuest } from './guest';

describe('normalizeName', () => {
  test('trims and collapses whitespace', () => {
    assert.strictEqual(normalizeName('  Asha   Rao '), 'Asha Rao');
  });

  test('accepts non-Latin scripts, initials, apostrophes and hyphens', () => {
    for (const name of ['आशा राव', "D'Souza", 'A. R. Khan', 'Anne-Marie']) {
      assert.strictEqual(normalizeName(name), name);
    }
  });

  test('rejects empty, one-letter, numeric and overlong names', () => {
    for (const name of ['', '  ', 'A', '12345', 'a'.repeat(61)]) {
      assert.strictEqual(normalizeName(name), null);
    }
  });

  test('rejects spreadsheet formulas', () => {
    for (const name of ['=IMPORTXML("x")', '+SUM(A1)', '-Asha', '@Asha']) {
      assert.strictEqual(normalizeName(name), null);
    }
  });
});

describe('normalizePhone', () => {
  test('reduces every common Indian format to ten digits', () => {
    for (const phone of ['9876543210', '98765 43210', '+91 98765-43210', '919876543210', '09876543210']) {
      assert.strictEqual(normalizePhone(phone), '9876543210');
    }
  });

  test('keeps the country code on international numbers', () => {
    assert.strictEqual(normalizePhone('+44 7911 123456'), '+447911123456');
  });

  test('rejects numbers that cannot be Indian mobiles', () => {
    for (const phone of ['', '12345', '1234567890', '98765432101', '+91 12345 67890', 'call me 9876543210']) {
      assert.strictEqual(normalizePhone(phone), null);
    }
  });
});

describe('validateGuest', () => {
  test('returns the cleaned guest when both fields are valid', () => {
    assert.deepEqual(validateGuest({ name: ' Asha Rao ', phone: '+91 9876543210' }), {
      guest: { name: 'Asha Rao', phone: '9876543210' },
      errors: {},
    });
  });

  test('reports each invalid field and handles non-string input', () => {
    const result = validateGuest({ name: 5, phone: null });
    assert.strictEqual(result.guest, null);
    assert.ok(result.errors.name);
    assert.ok(result.errors.phone);
  });

  test('handles a body that is not an object', () => {
    assert.strictEqual(validateGuest(null).guest, null);
  });
});
