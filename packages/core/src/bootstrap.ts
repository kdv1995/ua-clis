import type { Type } from '@nestjs/common';
import { CommandFactory } from 'nest-commander';
import { CliError, toErrorPayload } from './errors';
import { OutputService } from './output.service';

export interface RunCliOptions {
  /** Program name used for plugin config lookup. */
  cliName?: string;
  /** Version string surfaced via --version. */
  version?: string;
}

/**
 * Single entry point used by every platform's main.ts.
 *
 * Wraps CommandFactory.run with consistent, agent-friendly failure handling:
 * errors are printed as JSON to stderr and the process exits with the error's
 * exit code (2 for config problems, 1 otherwise).
 */
export async function runCli(rootModule: Type, options: RunCliOptions = {}): Promise<void> {
  const output = new OutputService();

  const handle = (err: unknown): void => {
    // Commander throws a CommanderError for --help/--version and usage problems.
    // These already print their own output; don't wrap them as JSON failures.
    const commander = err as { name?: string; code?: string; exitCode?: number };
    if (
      commander &&
      (commander.name === 'CommanderError' ||
        (typeof commander.code === 'string' && commander.code.startsWith('commander.')))
    ) {
      process.exit(typeof commander.exitCode === 'number' ? commander.exitCode : 0);
    }
    output.printError(err);
    const code = err instanceof CliError ? err.exitCode : 1;
    process.exit(code);
  };

  try {
    await CommandFactory.run(rootModule, {
      cliName: options.cliName,
      version: options.version,
      logger: ['warn', 'error'],
      errorHandler: handle,
      serviceErrorHandler: handle,
    });
  } catch (err) {
    // Defensive: anything not captured by the handlers above.
    output.printError(toErrorPayload(err));
    process.exit(err instanceof CliError ? err.exitCode : 1);
  }
}
