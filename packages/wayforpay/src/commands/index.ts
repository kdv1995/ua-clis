import { StatusCommand } from './status.command';
import { TransactionsCommand } from './transactions.command';
import { RefundCommand } from './refund.command';
import { InvoiceCreateCommand } from './invoice-create.command';
import { InvoiceRemoveCommand } from './invoice-remove.command';
import { CallCommand } from './call.command';

export const commands = [
  StatusCommand,
  TransactionsCommand,
  RefundCommand,
  InvoiceCreateCommand,
  InvoiceRemoveCommand,
  CallCommand,
];
