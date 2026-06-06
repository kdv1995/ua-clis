import { PrivatBankService } from './privatbank.service';

describe('PrivatBankService', () => {
  let http: { get: jest.Mock };
  let service: PrivatBankService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue({ ok: true }) };
    service = new PrivatBankService(http as never);
  });

  it('rates() hits the pubinfo path with default coursid 5', async () => {
    await service.rates();
    expect(http.get).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', { coursid: 5 });
  });

  it('rates() forwards an explicit coursid (e.g. 11 = cashless)', async () => {
    await service.rates({ coursid: 11 });
    expect(http.get).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', { coursid: 11 });
  });

  it('history() forwards the date to the exchange_rates path', async () => {
    await service.history('01.12.2024');
    expect(http.get).toHaveBeenCalledWith('/p24api/exchange_rates?json', { date: '01.12.2024' });
  });

  it('call() passes the path and props straight through', async () => {
    await service.call('/p24api/pubinfo?json&exchange', { coursid: 11 });
    expect(http.get).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', { coursid: 11 });
  });

  it('call() defaults props to an empty object', async () => {
    await service.call('/p24api/pubinfo?json&exchange');
    expect(http.get).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', {});
  });
});
