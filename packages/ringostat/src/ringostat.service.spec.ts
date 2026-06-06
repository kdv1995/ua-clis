import { ConfigError } from '@ua-cli/core';
import { RingostatService } from './ringostat.service';

describe('RingostatService', () => {
  let http: { post: jest.Mock; request: jest.Mock };
  let service: RingostatService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, RINGOSTAT_API_KEY: 'test-key' };
    http = {
      post: jest.fn().mockResolvedValue({ ok: true }),
      request: jest.fn().mockResolvedValue({ ok: true }),
    };
    service = new RingostatService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('calls() posts to /calls/list with auth_key injected into the body alongside filters', async () => {
    await service.calls({ date_from: '2026-01-01', date_to: '2026-01-31' });
    expect(http.post).toHaveBeenCalledWith('/calls/list', {
      auth_key: 'test-key',
      date_from: '2026-01-01',
      date_to: '2026-01-31',
    });
  });

  it('calls() defaults to an auth_key-only body when no props are given', async () => {
    await service.calls();
    expect(http.post).toHaveBeenCalledWith('/calls/list', { auth_key: 'test-key' });
  });

  it('callback() posts to /callback with auth_key injected into the body', async () => {
    await service.callback({ from: '380501112233', to: '380441234567' });
    expect(http.post).toHaveBeenCalledWith('/callback', {
      auth_key: 'test-key',
      from: '380501112233',
      to: '380441234567',
    });
  });

  it('call() routes POST props (plus auth_key) into the JSON body, not the query', async () => {
    await service.call('POST', '/some/write', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/some/write',
      query: undefined,
      body: { auth_key: 'test-key', a: 1 },
    });
  });

  it('call() routes GET props (plus auth_key) into the query string, not the body', async () => {
    await service.call('GET', '/some/read', { page: 2 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/some/read',
      query: { auth_key: 'test-key', page: 2 },
      body: undefined,
    });
  });

  it('call() routes DELETE props (plus auth_key) into the query string', async () => {
    await service.call('DELETE', '/some/resource', { id: '7' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/some/resource',
      query: { auth_key: 'test-key', id: '7' },
      body: undefined,
    });
  });

  it('throws ConfigError (async rejection) when the auth key env var is missing', async () => {
    delete process.env.RINGOSTAT_API_KEY;
    await expect(service.calls()).rejects.toBeInstanceOf(ConfigError);
    await expect(service.callback({ to: 'x' })).rejects.toBeInstanceOf(ConfigError);
    await expect(service.call('GET', '/x')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
    expect(http.request).not.toHaveBeenCalled();
  });
});
