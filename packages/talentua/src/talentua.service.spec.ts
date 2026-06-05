import { ConfigError } from '@ua-cli/core';
import { TalentUaService } from './talentua.service';

describe('TalentUaService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: TalentUaService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, TALENTUA_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new TalentUaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('applies the Bearer Authorization header from TALENTUA_API_KEY', async () => {
    await service.request('GET', '/vacancies', { q: 'dev' });
    expect(http.get).toHaveBeenCalledWith('/vacancies', { q: 'dev' }, {
      Authorization: 'Bearer test-key',
    });
  });

  it('routes GET props into the query string', async () => {
    await service.request('GET', '/resumes', { page: 2 });
    expect(http.get).toHaveBeenCalledWith(
      '/resumes',
      { page: 2 },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
    expect(http.post).not.toHaveBeenCalled();
  });

  it('routes POST props into the request body', async () => {
    await service.request('POST', '/vacancies', { title: 'Engineer' });
    expect(http.post).toHaveBeenCalledWith(
      '/vacancies',
      { title: 'Engineer' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
    expect(http.get).not.toHaveBeenCalled();
  });

  it('routes DELETE props into the query string', async () => {
    await service.request('DELETE', '/vacancies/1', { soft: true });
    expect(http.delete).toHaveBeenCalledWith(
      '/vacancies/1',
      { soft: true },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('routes PUT props into the request body', async () => {
    await service.request('PUT', '/vacancies/1', { title: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(
      '/vacancies/1',
      { title: 'Updated' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('vacancies() hits GET /vacancies', async () => {
    await service.vacancies({ q: 'qa' });
    expect(http.get).toHaveBeenCalledWith(
      '/vacancies',
      { q: 'qa' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('resumes() hits GET /resumes', async () => {
    await service.resumes({ q: 'qa' });
    expect(http.get).toHaveBeenCalledWith(
      '/resumes',
      { q: 'qa' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('rejects with ConfigError when TALENTUA_API_KEY is missing', async () => {
    delete process.env.TALENTUA_API_KEY;
    await expect(service.request('GET', '/vacancies')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });
});
