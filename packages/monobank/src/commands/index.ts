import { InvoiceCreateCommand } from './invoice-create.command';
import { InvoiceStatusCommand } from './invoice-status.command';
import { InvoiceCancelCommand } from './invoice-cancel.command';
import { InvoiceRemoveCommand } from './invoice-remove.command';
import { PaymentInfoCommand } from './payment-info.command';
import { DetailsCommand } from './details.command';
import { StatementCommand } from './statement.command';
import { WalletPaymentCommand } from './wallet-payment.command';
import { WalletListCommand } from './wallet-list.command';
import { CallCommand } from './call.command';

export const commands = [
  InvoiceCreateCommand,
  InvoiceStatusCommand,
  InvoiceCancelCommand,
  InvoiceRemoveCommand,
  PaymentInfoCommand,
  DetailsCommand,
  StatementCommand,
  WalletPaymentCommand,
  WalletListCommand,
  CallCommand,
];
