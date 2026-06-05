import { requireEnv, getEnv, firstEnv } from './config';
import { ConfigError } from './errors';

describe('config helpers', () => {
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original };
  });

  afterAll(() => {
    process.env = original;
  });

  describe('requireEnv', () => {
    it('returns a set value', () => {
      process.env.UA_TEST_KEY = 'secret';
      expect(requireEnv('UA_TEST_KEY')).toBe('secret');
    });

    it('throws ConfigError (exit code 2) when missing', () => {
      delete process.env.UA_TEST_KEY;
      try {
        requireEnv('UA_TEST_KEY');
        fail('expected throw');
      } catch (err) {
        expect(err).toBeInstanceOf(ConfigError);
        expect((err as ConfigError).exitCode).toBe(2);
        expect((err as Error).message).toContain('UA_TEST_KEY');
      }
    });

    it('treats whitespace-only as missing', () => {
      process.env.UA_TEST_KEY = '   ';
      expect(() => requireEnv('UA_TEST_KEY')).toThrow(ConfigError);
    });
  });

  describe('getEnv', () => {
    it('returns the value or the fallback', () => {
      process.env.UA_TEST_KEY = 'v';
      expect(getEnv('UA_TEST_KEY')).toBe('v');
      delete process.env.UA_TEST_KEY;
      expect(getEnv('UA_TEST_KEY', 'def')).toBe('def');
      expect(getEnv('UA_TEST_KEY')).toBeUndefined();
    });
  });

  describe('firstEnv', () => {
    it('returns the first set alias', () => {
      delete process.env.A_KEY;
      process.env.B_KEY = 'fromB';
      expect(firstEnv(['A_KEY', 'B_KEY'])).toBe('fromB');
    });

    it('returns the fallback when none are set', () => {
      delete process.env.A_KEY;
      delete process.env.B_KEY;
      expect(firstEnv(['A_KEY', 'B_KEY'], 'fb')).toBe('fb');
    });
  });
});
