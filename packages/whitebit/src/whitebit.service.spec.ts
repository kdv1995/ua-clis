import { WhiteBitService } from './whitebit.service';

describe('WhiteBitService', () => {
  let http: { get: jest.Mock };
  let service: WhiteBitService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue({ ok: true }) };
    service = new WhiteBitService(http as never);
  });

  it('markets() hits the public markets path', async () => {
    await service.markets();
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/markets');
  });

  it('ticker() hits the public ticker path', async () => {
    await service.ticker();
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/ticker');
  });

  it('assets() hits the public assets path', async () => {
    await service.assets();
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/assets');
  });

  it('orderbook() interpolates the market and forwards props as query', async () => {
    await service.orderbook('BTC_USDT', { limit: 50, level: 0 });
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/orderbook/BTC_USDT', {
      limit: 50,
      level: 0,
    });
  });

  it('orderbook() URL-encodes the market segment', async () => {
    await service.orderbook('BTC/USDT');
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/orderbook/BTC%2FUSDT', {});
  });

  it('trades() interpolates the market and forwards props as query', async () => {
    await service.trades('BTC_USDT', { type: 'buy' });
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/trades/BTC_USDT', {
      type: 'buy',
    });
  });

  it('trades() URL-encodes the market segment', async () => {
    await service.trades('BTC/USDT');
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/trades/BTC%2FUSDT', {});
  });

  it('call() passes the path and props straight through', async () => {
    await service.call('/api/v4/public/fee', { market: 'BTC_USDT' });
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/fee', {
      market: 'BTC_USDT',
    });
  });

  it('call() defaults to empty props', async () => {
    await service.call('/api/v4/public/time');
    expect(http.get).toHaveBeenCalledWith('/api/v4/public/time', {});
  });
});
