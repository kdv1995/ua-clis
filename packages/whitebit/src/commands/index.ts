import { MarketsCommand } from './markets.command';
import { TickerCommand } from './ticker.command';
import { AssetsCommand } from './assets.command';
import { OrderbookCommand } from './orderbook.command';
import { TradesCommand } from './trades.command';
import { CallCommand } from './call.command';

export const commands = [
  MarketsCommand,
  TickerCommand,
  AssetsCommand,
  OrderbookCommand,
  TradesCommand,
  CallCommand,
];
