/**
 * Error taxonomy shared by every CLI.
 *
 * The distinction matters for exit codes and for what we show an agent:
 * - ConfigError  -> the operator/agent did something wrong (missing env, bad arg). Exit 2.
 * - ApiError     -> the upstream API rejected or failed the request. Exit 1, includes status/body.
 * - CliError     -> any other expected, surfaced failure. Exit 1.
 */

export class CliError extends Error {
  /** Process exit code to use when this error reaches the top level. */
  readonly exitCode: number;

  constructor(message: string, exitCode = 1) {
    super(message);
    this.name = 'CliError';
    this.exitCode = exitCode;
  }
}

export class ConfigError extends CliError {
  constructor(message: string) {
    super(message, 2);
    this.name = 'ConfigError';
  }
}

export class ApiError extends CliError {
  /** HTTP status code returned by the upstream API. */
  readonly status: number;
  /** Parsed response body (JSON object/array) or raw text, whatever came back. */
  readonly body: unknown;
  /** The request that triggered this error, for debugging. */
  readonly request?: { method: string; url: string };

  constructor(
    message: string,
    status: number,
    body: unknown,
    request?: { method: string; url: string },
  ) {
    super(message, 1);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.request = request;
  }
}

/** Serialize any thrown value into a stable, agent-friendly shape. */
export function toErrorPayload(err: unknown): {
  error: string;
  name: string;
  status?: number;
  body?: unknown;
  request?: { method: string; url: string };
} {
  if (err instanceof ApiError) {
    return {
      error: err.message,
      name: err.name,
      status: err.status,
      body: err.body,
      request: err.request,
    };
  }
  if (err instanceof CliError) {
    return { error: err.message, name: err.name };
  }
  if (err instanceof Error) {
    return { error: err.message, name: err.name };
  }
  return { error: String(err), name: 'UnknownError' };
}
