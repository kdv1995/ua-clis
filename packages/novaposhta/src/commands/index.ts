import { TrackCommand } from './track.command';
import { CitiesCommand } from './cities.command';
import { WarehousesCommand } from './warehouses.command';
import { SettlementsCommand } from './settlements.command';
import { PriceCommand } from './price.command';
import { WaybillListCommand } from './waybill-list.command';
import { WaybillCreateCommand } from './waybill-create.command';
import { WaybillDeleteCommand } from './waybill-delete.command';
import { CallCommand } from './call.command';

export const commands = [
  TrackCommand,
  CitiesCommand,
  WarehousesCommand,
  SettlementsCommand,
  PriceCommand,
  WaybillListCommand,
  WaybillCreateCommand,
  WaybillDeleteCommand,
  CallCommand,
];
