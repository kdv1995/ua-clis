import { MeCommand } from './me.command';
import { CategoriesCommand } from './categories.command';
import { CategoryAttributesCommand } from './category-attributes.command';
import { CitiesCommand } from './cities.command';
import { AdvertsListCommand } from './adverts-list.command';
import { AdvertGetCommand } from './advert-get.command';
import { AdvertCreateCommand } from './advert-create.command';
import { AdvertUpdateCommand } from './advert-update.command';
import { AdvertDeleteCommand } from './advert-delete.command';
import { AdvertCommandCommand } from './advert-command.command';
import { MessagesListCommand } from './messages-list.command';
import { MessageSendCommand } from './message-send.command';
import { BalanceCommand } from './balance.command';
import { AdvertStatsCommand } from './advert-stats.command';
import { CallCommand } from './call.command';

export const commands = [
  MeCommand,
  CategoriesCommand,
  CategoryAttributesCommand,
  CitiesCommand,
  AdvertsListCommand,
  AdvertGetCommand,
  AdvertCreateCommand,
  AdvertUpdateCommand,
  AdvertDeleteCommand,
  AdvertCommandCommand,
  MessagesListCommand,
  MessageSendCommand,
  BalanceCommand,
  AdvertStatsCommand,
  CallCommand,
];
