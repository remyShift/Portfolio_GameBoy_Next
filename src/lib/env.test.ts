import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const VALID_ENV = { RESEND_API_KEY: 're_test', FROM_EMAIL: 'from@example.com', TO_EMAIL: 'to@example.com' };

/** The configuration is read once per process: each test starts a new one. */
async function readEnvWith(env: Partial<typeof VALID_ENV>) {
  for (const [name, value] of Object.entries({ ...VALID_ENV, ...env })) vi.stubEnv(name, value);
  const { getServerEnv } = await import('./env');
  return getServerEnv();
}

describe('the email configuration', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  it('gives the key and both addresses', async () => {
    await expect(readEnvWith({})).resolves.toEqual(VALID_ENV);
  });

  it.each([
    ['a missing key', 'RESEND_API_KEY', ''],
    ['a sender that is not an address', 'FROM_EMAIL', 'nobody'],
    ['a recipient that is not an address', 'TO_EMAIL', ''],
  ])('names %s', async (_case, name, value) => {
    await expect(readEnvWith({ [name]: value })).rejects.toThrow(name);
  });

  it('names everything that is wrong at once', async () => {
    await expect(readEnvWith({ RESEND_API_KEY: '', TO_EMAIL: 'nobody' })).rejects.toThrow(/RESEND_API_KEY.*TO_EMAIL/);
  });

  it('never repeats the key in its error', async () => {
    await expect(readEnvWith({ RESEND_API_KEY: 're_secret', TO_EMAIL: '' })).rejects.not.toThrow('re_secret');
  });
});
