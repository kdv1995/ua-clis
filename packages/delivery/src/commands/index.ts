import { CitiesCommand } from './cities.command';
import { WarehousesCommand } from './warehouses.command';
import { CalculateCommand } from './calculate.command';
import { TrackingCommand } from './tracking.command';
import { ReceiptCreateCommand } from './receipt-create.command';
import { CallCommand } from './call.command';

export const commands = [
  CitiesCommand,
  WarehousesCommand,
  CalculateCommand,
  TrackingCommand,
  ReceiptCreateCommand,
  CallCommand,
];
