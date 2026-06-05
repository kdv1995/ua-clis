import { CompanyCommand } from './company.command';
import { SearchCommand } from './search.command';
import { RegistrationActionsCommand } from './registration-actions.command';
import { CourtCommand } from './court.command';
import { VehicleCommand } from './vehicle.command';
import { RealtyCommand } from './realty.command';
import { SanctionsCommand } from './sanctions.command';
import { SubscribeCommand } from './subscribe.command';
import { UnsubscribeCommand } from './unsubscribe.command';
import { CallCommand } from './call.command';

export const commands = [
  CompanyCommand,
  SearchCommand,
  RegistrationActionsCommand,
  CourtCommand,
  VehicleCommand,
  RealtyCommand,
  SanctionsCommand,
  SubscribeCommand,
  UnsubscribeCommand,
  CallCommand,
];
