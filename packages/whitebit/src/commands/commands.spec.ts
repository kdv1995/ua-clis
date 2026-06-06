import { ConfigError } from '@ua-cli/core';
import { MarketsCommand } from './markets.command';
import { TickerCommand } from './ticker.command';
import { AssetsCommand } from './assets.command';
import { OrderbookCommand } from './orderbook.command';
import { TradesCommand } from './trades.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    markets: jest.fn().mockResolvedValue([{ name: 'BTC_USDT' }]),
    ticker: jest.fn().mockResolvedValue({
      BTC_USDT: { last_price: '1' },
      ETH_USDT: { last_price: '2' },
    }),
    assets: jest.fn().mockResolvedValue({ BTC: {} }),
    orderbook: jest.fn().mockResolvedValue({ asks: [], bids: [] }),
    trades: jest.fn().mockResolvedValue([{ id: 1 }]),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('MarketsCommand', () => {
  it('prints the markets list', async () => {
    const { api, out } = mocks();
    const cmd = new MarketsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.markets).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith([{ name: 'BTC_USDT' }], { raw: undefined });
  });
});

describe('AssetsCommand', () => {
  it('prints the assets map', async () => {
    const { api, out } = mocks();
    const cmd = new AssetsCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.assets).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ BTC: {} }, { raw: true });
  });
});

describe('TickerCommand', () => {
  it('prints all tickers when --market is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new TickerCommand(api as never, out as never);
    await cmd.run([], {});
    expect(out.print).toHaveBeenCalledWith(
      { BTC_USDT: { last_price: '1' }, ETH_USDT: { last_price: '2' } },
      { raw: undefined },
    );
  });

  it('filters to the requested market key', async () => {
    const { api, out } = mocks();
    const cmd = new TickerCommand(api as never, out as never);
    await cmd.run([], { market: 'ETH_USDT' });
    expect(out.print).toHaveBeenCalledWith({ last_price: '2' }, { raw: undefined });
  });
});

describe('OrderbookCommand', () => {
  it('parses --props JSON and forwards market and props', async () => {
    const { api, out } = mocks();
    const cmd = new OrderbookCommand(api as never, out as never);
    await cmd.run(['BTC_USDT'], { props: '{"limit":50}' });
    expect(api.orderbook).toHaveBeenCalledWith('BTC_USDT', { limit: 50 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new OrderbookCommand(api as never, out as never);
    await cmd.run(['BTC_USDT'], {});
    expect(api.orderbook).toHaveBeenCalledWith('BTC_USDT', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrderbookCommand(api as never, out as never);
    await expect(cmd.run(['BTC_USDT'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('TradesCommand', () => {
  it('parses --props JSON and forwards market and props', async () => {
    const { api, out } = mocks();
    const cmd = new TradesCommand(api as never, out as never);
    await cmd.run(['BTC_USDT'], { props: '{"type":"buy"}' });
    expect(api.trades).toHaveBeenCalledWith('BTC_USDT', { type: 'buy' });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new TradesCommand(api as never, out as never);
    await expect(cmd.run(['BTC_USDT'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/api/v4/public/fee'], { props: '{"market":"BTC_USDT"}' });
    expect(api.call).toHaveBeenCalledWith('/api/v4/public/fee', { market: 'BTC_USDT' });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/api/v4/public/time'], {});
    expect(api.call).toHaveBeenCalledWith('/api/v4/public/time', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['/api/v4/public/time'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
