import { ConfigError } from './errors';

/**
 * Read a required environment variable, throwing a ConfigError (exit code 2)
 * with an actionable message when it is missing.
 *
 * Called lazily at command-execution time (never in a constructor) so that
 * `--help` and offline discovery work without any credentials configured.
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new ConfigError(
      `Missing required environment variable ${name}. ` +
        `Set it (e.g. export ${name}=...) and re-run.`,
    );
  }
  return value;
}

/** Read an optional environment variable, returning a fallback when unset. */
export function getEnv(name: string, fallback?: string): string | undefined {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    return fallback;
  }
  return value;
}

/** Read the first of several env var names that is set (alias support). */
export function firstEnv(names: string[], fallback?: string): string | undefined {
  for (const name of names) {
    const value = getEnv(name);
    if (value !== undefined) {
      return value;
    }
  }
  return fallback;
}
