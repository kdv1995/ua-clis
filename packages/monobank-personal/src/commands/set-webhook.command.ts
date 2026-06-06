import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { MonobankPersonalService } from '../monobank-personal.service';

interface SetWebhookOptions {
  url?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Registers a webhook URL for statement push notifications
 * (POST /personal/webhook). This changes account-side state, so it is gated
 * behind --confirm.
 */
@Command({
  name: 'set-webhook',
  description: 'Register a statement webhook URL (POST /personal/webhook). Requires --confirm.',
})
export class SetWebhookCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankPersonalService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SetWebhookOptions): Promise<void> {
    if (!options.url) {
      throw new ConfigError('--url <url> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'set-webhook changes your account webhook configuration. ' +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.setWebhook(options.url);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--url <url>', description: 'Webhook URL to receive statement notifications' })
  parseUrl(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the webhook change' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
