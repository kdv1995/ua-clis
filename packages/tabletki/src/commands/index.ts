import { OrdersCommand } from './orders.command';
import { OrdersByDateCommand } from './orders-by-date.command';
import { StatusSetCommand } from './status-set.command';
import { DeliveryServicesCommand } from './delivery-services.command';
import { CallCommand } from './call.command';

export const commands = [
  OrdersCommand,
  OrdersByDateCommand,
  StatusSetCommand,
  DeliveryServicesCommand,
  CallCommand,
];
