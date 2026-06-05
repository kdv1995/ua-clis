import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface MessageSendOptions {
  text?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends a message in a thread (POST /threads/{id}/messages). Sending a message
 * to a counterparty is an outbound write, so it is gated behind --confirm.
 */
@Command({
  name: 'message-send',
  description: 'Send a message in a thread (POST /threads/{id}/messages). Requires --confirm.',
  arguments: '<threadId>',
})
export class MessageSendCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: MessageSendOptions): Promise<void> {
    const [threadId] = params;
    if (!threadId) {
      throw new ConfigError('A <threadId> argument is required.');
    }
    if (!options.text) {
      throw new ConfigError('--text <message> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        `message-send delivers a real message to thread ${threadId}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.sendMessage(threadId, options.text);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-t, --text <message>', description: 'Message body to send' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm sending the message' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
