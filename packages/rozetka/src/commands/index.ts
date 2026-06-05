import { LoginCommand } from './login.command';
import { ItemsSearchCommand } from './items-search.command';
import { OrderGetCommand } from './order-get.command';
import { OrderUpdateCommand } from './order-update.command';
import { BusinessTypesCommand } from './business-types.command';
import { LogoutCommand } from './logout.command';
import { CallCommand } from './call.command';

export const commands = [
  LoginCommand,
  ItemsSearchCommand,
  OrderGetCommand,
  OrderUpdateCommand,
  BusinessTypesCommand,
  LogoutCommand,
  CallCommand,
];
