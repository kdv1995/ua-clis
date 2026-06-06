import { SpendingService } from './spending.service';

describe('SpendingService', () => {
  let http: { get: jest.Mock };
  let service: SpendingService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue({ documents: [] }) };
    service = new SpendingService(http as never);
  });

  it('contracts() hits /api/v2/disposers/contracts and forwards props as query', async () => {
    await service.contracts({ edrpou: '12345678', amountFrom: 1000 });
    expect(http.get).toHaveBeenCalledWith('/api/v2/disposers/contracts', {
      edrpou: '12345678',
      amountFrom: 1000,
    });
  });

  it('contracts() defaults to empty props', async () => {
    await service.contracts();
    expect(http.get).toHaveBeenCalledWith('/api/v2/disposers/contracts', {});
  });

  it('transactions() hits /api/v2/transactions and forwards props as query', async () => {
    await service.transactions({ edrpou: '12345678', dateFrom: '2024-01-01' });
    expect(http.get).toHaveBeenCalledWith('/api/v2/transactions', {
      edrpou: '12345678',
      dateFrom: '2024-01-01',
    });
  });

  it('transactions() defaults to empty props', async () => {
    await service.transactions();
    expect(http.get).toHaveBeenCalledWith('/api/v2/transactions', {});
  });

  it('call() passes the path and props straight through', async () => {
    await service.call('/api/v2/disposers', { page: 2 });
    expect(http.get).toHaveBeenCalledWith('/api/v2/disposers', { page: 2 });
  });

  it('call() defaults to empty props', async () => {
    await service.call('/api/v2/transactions');
    expect(http.get).toHaveBeenCalledWith('/api/v2/transactions', {});
  });
});
