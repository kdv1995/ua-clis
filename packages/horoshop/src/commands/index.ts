import { LoginCommand } from './login.command';
import { ProductsExportCommand } from './products-export.command';
import { UsersExportCommand } from './users-export.command';
import { OrdersGetCommand } from './orders-get.command';
import { OrdersSaveCommand } from './orders-save.command';
import { ProductsImportCommand } from './products-import.command';
import { CallCommand } from './call.command';

export const commands = [
  LoginCommand,
  ProductsExportCommand,
  UsersExportCommand,
  OrdersGetCommand,
  OrdersSaveCommand,
  ProductsImportCommand,
  CallCommand,
];
