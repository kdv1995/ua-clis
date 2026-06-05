import { ProductsListCommand } from './products-list.command';
import { ProductGetCommand } from './product-get.command';
import { ProductByExternalCommand } from './product-by-external.command';
import { ProductsEditCommand } from './products-edit.command';
import { OrdersListCommand } from './orders-list.command';
import { OrderGetCommand } from './order-get.command';
import { OrdersSetStatusCommand } from './orders-set-status.command';
import { ClientsListCommand } from './clients-list.command';
import { ClientGetCommand } from './client-get.command';
import { PaymentOptionsCommand } from './payment-options.command';
import { DeliveryOptionsCommand } from './delivery-options.command';
import { MessagesListCommand } from './messages-list.command';
import { GroupsListCommand } from './groups-list.command';
import { CallCommand } from './call.command';

export const commands = [
  ProductsListCommand,
  ProductGetCommand,
  ProductByExternalCommand,
  ProductsEditCommand,
  OrdersListCommand,
  OrderGetCommand,
  OrdersSetStatusCommand,
  ClientsListCommand,
  ClientGetCommand,
  PaymentOptionsCommand,
  DeliveryOptionsCommand,
  MessagesListCommand,
  GroupsListCommand,
  CallCommand,
];
