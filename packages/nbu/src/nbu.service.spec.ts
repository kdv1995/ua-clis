import { NbuService } from './nbu.service';
import { EXCHANGE_PATH, EXCHANGE_NEW_PATH } from './constants';

describe('NbuService', () => {
  let http: { get: jest.Mock };
  let service: NbuService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue([{ cc: 'USD', rate: 41.5 }]) };
    service = new NbuService(http as never);
  });

  it('rates() hits the exchange?json path with a valcode/date query', async () => {
    await service.rates({ code: 'usd', date: '20240101' });
    expect(http.get).toHaveBeenCalledWith(EXCHANGE_PATH, {
      valcode: 'usd',
      date: '20240101',
    });
  });

  it('rates() with no args still passes a (blank) valcode/date query', async () => {
    await service.rates();
    expect(http.get).toHaveBeenCalledWith(EXCHANGE_PATH, {
      valcode: undefined,
      date: undefined,
    });
  });

  it('exchangeNew() hits the exchangenew?json path with a date query', async () => {
    await service.exchangeNew({ date: '20240101' });
    expect(http.get).toHaveBeenCalledWith(EXCHANGE_NEW_PATH, { date: '20240101' });
  });

  it('call() forwards the given path and props as the query', async () => {
    await service.call('/NBUStatService/v1/statdirectory/exchange?json', {
      valcode: 'eur',
    });
    expect(http.get).toHaveBeenCalledWith(
      '/NBUStatService/v1/statdirectory/exchange?json',
      { valcode: 'eur' },
    );
  });

  it('call() defaults props to an empty object', async () => {
    await service.call('/NBUStatService/v1/statdirectory/exchange?json');
    expect(http.get).toHaveBeenCalledWith(
      '/NBUStatService/v1/statdirectory/exchange?json',
      {},
    );
  });
});
