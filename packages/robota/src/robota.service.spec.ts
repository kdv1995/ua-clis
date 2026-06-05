import { RobotaService } from './robota.service';

/** Full mock of the HttpClient surface the service may touch. */
function httpMock() {
  return {
    get: jest.fn().mockResolvedValue({}),
    post: jest.fn().mockResolvedValue({}),
    put: jest.fn().mockResolvedValue({}),
    delete: jest.fn().mockResolvedValue({}),
    request: jest.fn().mockResolvedValue({}),
  };
}

describe('RobotaService', () => {
  let http: ReturnType<typeof httpMock>;
  let service: RobotaService;
  const original = process.env;

  beforeEach(() => {
    // Start with no token so keyless reads are the default.
    process.env = { ...original };
    delete process.env.ROBOTA_TOKEN;
    http = httpMock();
    service = new RobotaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('companies() GETs /companies', async () => {
    await service.companies();
    expect(http.get).toHaveBeenCalledWith('companies', undefined, {});
  });

  it('companiesFilter() GETs /companies/filter with query', async () => {
    await service.companiesFilter({ keyword: 'dev' });
    expect(http.get).toHaveBeenCalledWith('companies/filter', { keyword: 'dev' }, {});
  });

  it('company(id) GETs /company/{id}', async () => {
    await service.company('42');
    expect(http.get).toHaveBeenCalledWith('company/42', undefined, {});
  });

  it('companyVacancies(id) GETs /company/{id}/vacancies', async () => {
    await service.companyVacancies('42');
    expect(http.get).toHaveBeenCalledWith('company/42/vacancies', undefined, {});
  });

  it('publishedVacancies(notebookId) GETs the published-vacancies path', async () => {
    await service.publishedVacancies('nb7');
    expect(http.get).toHaveBeenCalledWith(
      'companies/nb7/published-vacancies',
      undefined,
      {},
    );
  });

  it('vacancy(id) GETs /vacancy/{id}', async () => {
    await service.vacancy('900');
    expect(http.get).toHaveBeenCalledWith('vacancy/900', undefined, {});
  });

  it('vacancySearch(query) GETs /vacancy/search with query', async () => {
    await service.vacancySearch({ keywords: 'node', page: 1 });
    expect(http.get).toHaveBeenCalledWith(
      'vacancy/search',
      { keywords: 'node', page: 1 },
      {},
    );
  });

  it('vacancyCount(query) GETs /vacancy/count with query', async () => {
    await service.vacancyCount({ keywords: 'node' });
    expect(http.get).toHaveBeenCalledWith('vacancy/count', { keywords: 'node' }, {});
  });

  it('sends NO Authorization header when ROBOTA_TOKEN is unset', async () => {
    await service.companies();
    expect(http.get).toHaveBeenCalledWith('companies', undefined, {});
    const headers = http.get.mock.calls[0][2] as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
  });

  it('sends a Bearer Authorization header when ROBOTA_TOKEN is set', async () => {
    process.env.ROBOTA_TOKEN = 'secret-token';
    await service.companies();
    expect(http.get).toHaveBeenCalledWith('companies', undefined, {
      Authorization: 'Bearer secret-token',
    });
  });

  it('generic call routes GET props to the query string (no body)', async () => {
    await service.call('GET', 'vacancy/search', { keywords: 'qa' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'vacancy/search',
      headers: {},
      query: { keywords: 'qa' },
      body: undefined,
    });
  });

  it('generic call routes POST props to the body (no query)', async () => {
    await service.call('POST', 'something', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'something',
      headers: {},
      query: undefined,
      body: { a: 1 },
    });
  });

  it('generic call attaches the Bearer header when ROBOTA_TOKEN is set', async () => {
    process.env.ROBOTA_TOKEN = 'tkn';
    await service.call('GET', 'companies', {});
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ headers: { Authorization: 'Bearer tkn' } }),
    );
  });
});
