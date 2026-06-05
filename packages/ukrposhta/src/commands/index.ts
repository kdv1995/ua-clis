import { DocCommand } from './doc.command';
import { ApiDocsCommand } from './api-docs.command';
import { AddressGetCommand } from './address-get.command';
import { AddressCreateCommand } from './address-create.command';
import { ClientCreateCommand } from './client-create.command';
import { ShipmentCreateCommand } from './shipment-create.command';
import { ShipmentGetCommand } from './shipment-get.command';
import { ShipmentGroupCreateCommand } from './shipment-group-create.command';
import { ShipmentGroupCountCommand } from './shipment-group-count.command';
import { CallCommand } from './call.command';

export const commands = [
  DocCommand,
  ApiDocsCommand,
  AddressGetCommand,
  AddressCreateCommand,
  ClientCreateCommand,
  ShipmentCreateCommand,
  ShipmentGetCommand,
  ShipmentGroupCreateCommand,
  ShipmentGroupCountCommand,
  CallCommand,
];
