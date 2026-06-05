import { ConfigError } from './errors';

/**
 * Parse a JSON string coming from a CLI argument/flag, turning syntax errors
 * into a ConfigError (exit code 2) with a clear, actionable message instead of
 * an opaque SyntaxError stack trace.
 */
export function parseJson<T = unknown>(input: string, label = 'value'): T {
  try {
    return JSON.parse(input) as T;
  } catch (err) {
    throw new ConfigError(
      `Could not parse ${label} as JSON: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}
