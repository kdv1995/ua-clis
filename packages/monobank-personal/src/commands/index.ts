import { ClientInfoCommand } from './client-info.command';
import { StatementCommand } from './statement.command';
import { CurrencyCommand } from './currency.command';
import { SetWebhookCommand } from './set-webhook.command';
import { CallCommand } from './call.command';

export const commands = [
  ClientInfoCommand,
  StatementCommand,
  CurrencyCommand,
  SetWebhookCommand,
  CallCommand,
];
