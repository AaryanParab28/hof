import { afterEach, assert, beforeEach, describe, test, vi } from 'vitest';
import { POST } from '../api/guest';

const SHEET_URL = 'https://script.google.com/macros/s/test/exec';
const VALID = { name: 'Asha Rao', phone: '98765 43210' };

function post(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request('https://www.highnesshof.com/api/guest', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

describe('POST /api/guest', () => {
  beforeEach(() => {
    process.env.GUEST_SHEET_URL = SHEET_URL;
    process.env.GUEST_SHEET_SECRET = 'test-secret';
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  test('forwards the cleaned guest and secret to the sheet', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ ok: true }));
    const response = await post(VALID);
    assert.strictEqual(response.status, 200);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    assert.strictEqual(url, SHEET_URL);
    assert.deepEqual(JSON.parse(init.body as string), {
      name: 'Asha Rao',
      phone: '9876543210',
      secret: 'test-secret',
    });
  });

  test('rejects invalid details without calling the sheet', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ ok: true }));
    assert.strictEqual((await post({ name: '', phone: '1' })).status, 400);
    assert.strictEqual((await post('not json')).status, 400);
    assert.strictEqual(fetchMock.mock.calls.length, 0);
  });

  test('rejects posts from other sites', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json({ ok: true }));
    assert.strictEqual((await post(VALID, { origin: 'https://evil.example' })).status, 403);
    assert.strictEqual(fetchMock.mock.calls.length, 0);
  });

  test('reports failure when the sheet refuses, returns a web page, or is unreachable', async () => {
    const failures = [
      async () => Response.json({ ok: false }),
      async () => new Response('<html>Sign in</html>'),
      async () => {
        throw new Error('timeout');
      },
    ];
    for (const failure of failures) {
      vi.spyOn(globalThis, 'fetch').mockImplementation(failure);
      assert.strictEqual((await post(VALID)).status, 502);
    }
  });

  test('reports missing configuration', async () => {
    delete process.env.GUEST_SHEET_URL;
    assert.strictEqual((await post(VALID)).status, 503);
  });
});
