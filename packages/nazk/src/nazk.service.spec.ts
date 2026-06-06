import { NazkService } from './nazk.service';

describe('NazkService', () => {
  let http: { get: jest.Mock };
  let service: NazkService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue({ data: [] }) };
    service = new NazkService(http as never);
  });

  it('search() hits /v2/documents/list forwarding the query', async () => {
    await service.search({ query: 'іванов', declaration_year: 2023 });
    expect(http.get).toHaveBeenCalledWith('/v2/documents/list', {
      query: 'іванов',
      declaration_year: 2023,
    });
  });

  it('search() defaults to an empty query object', async () => {
    await service.search();
    expect(http.get).toHaveBeenCalledWith('/v2/documents/list', {});
  });

  it('declaration() encodes the id into the path', async () => {
    await service.declaration('a b/c');
    expect(http.get).toHaveBeenCalledWith('/v2/documents/a%20b%2Fc');
  });

  it('countries() hits /v2/countries/list', async () => {
    await service.countries();
    expect(http.get).toHaveBeenCalledWith('/v2/countries/list');
  });

  it('call() passes the path and props through as query', async () => {
    await service.call('/v2/documents/list', { page: 2 });
    expect(http.get).toHaveBeenCalledWith('/v2/documents/list', { page: 2 });
  });

  it('call() defaults to empty props', async () => {
    await service.call('/v2/countries/list');
    expect(http.get).toHaveBeenCalledWith('/v2/countries/list', {});
  });
});
