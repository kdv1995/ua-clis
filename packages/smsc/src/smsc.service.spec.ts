import { ConfigError } from '@ua-cli/core';
import { SmscService } from './smsc.service';

describe('SmscService', () => {
  let http: { get: jest.Mock; post: jest.Mock; put: jest.Mock; delete: jest.Mock; request: jest.Mock };
  let service: SmscService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, SMSC_LOGIN: 'test-login', SMSC_PASSWORD: 'test-psw' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new SmscService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('send hits /sys/send.php with login, psw, fmt=3, phones and mes in the query', async () => {
    await service.send({ phones: '380501112233', message: 'hi' });
    expect(http.get).toHaveBeenCalledWith('/sys/send.php', {
      login: 'test-login',
      psw: 'test-psw',
      fmt: 3,
      phones: '380501112233',
      mes: 'hi',
    });
  });

  it('status hits /sys/status.php with credentials, id and phone', async () => {
    await service.status({ id: '42', phone: '380501112233' });
    expect(http.get).toHaveBeenCalledWith('/sys/status.php', {
      login: 'test-login',
      psw: 'test-psw',
      fmt: 3,
      id: '42',
      phone: '380501112233',
    });
  });

  it('balance hits /sys/balance.php with only the credential query', async () => {
    await service.balance();
    expect(http.get).toHaveBeenCalledWith('/sys/balance.php', {
      login: 'test-login',
      psw: 'test-psw',
      fmt: 3,
    });
  });

  it('always injects fmt=3 so SMSC replies with JSON', async () => {
    await service.balance();
    const query = http.get.mock.calls[0][1] as Record<string, unknown>;
    expect(query.fmt).toBe(3);
  });

  it('rejects with ConfigError when SMSC_LOGIN is missing', async () => {
    delete process.env.SMSC_LOGIN;
    await expect(service.balance()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('rejects with ConfigError when SMSC_PASSWORD is missing', async () => {
    delete process.env.SMSC_PASSWORD;
    await expect(service.send({ phones: '380', message: 'x' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call sends props as query for GET (credentials merged in)', async () => {
    await service.call('GET', '/sys/status.php', { id: '9', phone: '380' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/sys/status.php',
      query: { login: 'test-login', psw: 'test-psw', fmt: 3, id: '9', phone: '380' },
      body: undefined,
    });
  });

  it('call sends props as query for DELETE (credentials merged in)', async () => {
    await service.call('DELETE', '/sys/del.php', { id: '9' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/sys/del.php',
      query: { login: 'test-login', psw: 'test-psw', fmt: 3, id: '9' },
      body: undefined,
    });
  });

  it('call sends props as body for POST (credentials stay in query)', async () => {
    await service.call('POST', '/sys/send.php', { phones: '380', mes: 'x' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/sys/send.php',
      query: { login: 'test-login', psw: 'test-psw', fmt: 3 },
      body: { phones: '380', mes: 'x' },
    });
  });
});
