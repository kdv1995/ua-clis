import { OrdersCommand } from './orders.command';
import { OrderCommand } from './order.command';
import { BuyersCommand } from './buyers.command';
import { ProductsCommand } from './products.command';
import { CardsCommand } from './cards.command';
import { OrderCreateCommand } from './order-create.command';
import { CallCommand } from './call.command';

export const commands = [
  OrdersCommand,
  OrderCommand,
  BuyersCommand,
  ProductsCommand,
  CardsCommand,
  OrderCreateCommand,
  CallCommand,
];
