import { Injectable, Optional } from '@nestjs/common';
import { toErrorPayload } from './errors';

export interface PrintOptions {
  /** Emit compact single-line JSON instead of the default pretty (2-space) JSON. */
  raw?: boolean;
}

/**
 * Central output writer. Everything an agent should parse goes to stdout as
 * JSON; everything diagnostic goes to stderr. Keeping this in one place means
 * every CLI in the monorepo speaks the same machine-readable dialect.
 */
@Injectable()
export class OutputService {
  constructor(
    @Optional() private readonly stdout: NodeJS.WritableStream = process.stdout,
    @Optional() private readonly stderr: NodeJS.WritableStream = process.stderr,
  ) {}

  /** Print a successful result as JSON to stdout. */
  print(data: unknown, options: PrintOptions = {}): void {
    this.stdout.write(this.format(data, options) + '\n');
  }

  /** Print a normalized error payload as JSON to stderr. */
  printError(err: unknown, options: PrintOptions = {}): void {
    this.stderr.write(this.format(toErrorPayload(err), options) + '\n');
  }

  /** Write a plain diagnostic line to stderr (not machine output). */
  info(message: string): void {
    this.stderr.write(message + '\n');
  }

  private format(data: unknown, options: PrintOptions): string {
    return options.raw ? JSON.stringify(data) : JSON.stringify(data, null, 2);
  }
}
