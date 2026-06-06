import { OrdersCommand } from './orders.command';
import { OrderCommand } from './order.command';
import { ClientsCommand } from './clients.command';
import { LeadsCommand } from './leads.command';
import { LeadCreateCommand } from './lead-create.command';
import { CallCommand } from './call.command';

export const commands = [
  OrdersCommand,
  OrderCommand,
  ClientsCommand,
  LeadsCommand,
  LeadCreateCommand,
  CallCommand,
];
