import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';
import { CHATBOT_CHANNELS } from '../constants';

interface RawOption {
  raw?: boolean;
}

const CHANNELS = Object.keys(CHATBOT_CHANNELS).join(', ');

@Command({ name: 'chatbot-account', description: 'Get chatbot account info (GET /chatbots/account).' })
export class ChatbotAccountCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.chatbotAccount(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'chatbot-bots', description: 'List connected bots across channels (GET /chatbots/bots).' })
export class ChatbotBotsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.chatbotBots(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'chatbot-dialogs', description: 'List recent dialogs (GET /chatbots/dialogs).' })
export class ChatbotDialogsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.chatbotDialogs(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface ChannelOption extends RawOption {
  channel?: string;
}

@Command({
  name: 'chatbot-flows',
  description: `List flows for a channel (GET /{channel}/flows). --channel one of: ${CHANNELS}.`,
})
export class ChatbotFlowsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: ChannelOption): Promise<void> {
    if (!o.channel) throw new ConfigError(`--channel is required (one of: ${CHANNELS}).`);
    this.out.print(await this.api.chatbotFlows(o.channel), { raw: o.raw });
  }
  @Option({ flags: '-c, --channel <channel>', description: `Messenger channel (${CHANNELS})` })
  parseChannel(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface ChatbotSendOptions extends ChannelOption {
  contact?: string;
  text?: string;
  message?: string;
  confirm?: boolean;
}

@Command({
  name: 'chatbot-send',
  description:
    'Send a message to a contact (POST /{channel}/contacts/send). Spends credit — requires --confirm.',
})
export class ChatbotSendCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: ChatbotSendOptions): Promise<void> {
    if (!o.channel) throw new ConfigError(`--channel is required (one of: ${CHANNELS}).`);
    if (!o.contact) throw new ConfigError('--contact <id> is required.');
    if (!o.text && !o.message) {
      throw new ConfigError('Provide --text <message> or --message <json>.');
    }
    if (!o.confirm) {
      throw new CliError(
        `chatbot-send delivers a real message via ${o.channel} and spends credit. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const message = o.message
      ? parseJson<unknown>(o.message, '--message')
      : { type: 'text', text: o.text };
    this.out.print(await this.api.sendChatbotMessage(o.channel, o.contact, message), {
      raw: o.raw,
    });
  }
  @Option({ flags: '-c, --channel <channel>', description: `Messenger channel (${CHANNELS})` })
  parseChannel(v: string): string {
    return v;
  }
  @Option({ flags: '--contact <id>', description: 'Target contact id' })
  parseContact(v: string): string {
    return v;
  }
  @Option({ flags: '-t, --text <message>', description: 'Text message body' })
  parseText(v: string): string {
    return v;
  }
  @Option({ flags: '--message <json>', description: 'Raw message object JSON (overrides --text)' })
  parseMessage(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm sending the message (spends credit)' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface ChatbotFlowRunOptions extends ChannelOption {
  contact?: string;
  flow?: string;
  confirm?: boolean;
}

@Command({
  name: 'chatbot-flow-run',
  description:
    'Run a flow for a contact (POST /{channel}/flows/run). Triggers messaging — requires --confirm.',
})
export class ChatbotFlowRunCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: ChatbotFlowRunOptions): Promise<void> {
    if (!o.channel) throw new ConfigError(`--channel is required (one of: ${CHANNELS}).`);
    if (!o.contact || !o.flow) throw new ConfigError('--contact <id> and --flow <id> are required.');
    if (!o.confirm) {
      throw new CliError(
        `chatbot-flow-run will start a flow for contact ${o.contact} via ${o.channel}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.runChatbotFlow(o.channel, o.contact, o.flow), { raw: o.raw });
  }
  @Option({ flags: '-c, --channel <channel>', description: `Messenger channel (${CHANNELS})` })
  parseChannel(v: string): string {
    return v;
  }
  @Option({ flags: '--contact <id>', description: 'Target contact id' })
  parseContact(v: string): string {
    return v;
  }
  @Option({ flags: '--flow <id>', description: 'Flow id to run' })
  parseFlow(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm running the flow' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
