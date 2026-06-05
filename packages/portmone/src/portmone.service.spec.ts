import { ConfigError } from '@ua-cli/core';
import { PortmoneService } from './portmone.service';

describe('PortmoneService', () => {
  let http: { post: jest.Mock; buildUrl: jest.Mock };
  let service: PortmoneService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      PORTMONE_PAYEE_ID: 'payee-1',
      PORTMONE_LOGIN: 'login-1',
      PORTMONE_PASSWORD: 'secret-1',
    };
    http = {
      post: jest.fn().mockResolvedValue({ result: 'ok' }),
      buildUrl: jest.fn().mockReturnValue('https://www.portmone.com.ua/gateway/'),
    };
    service = new PortmoneService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('request posts the raw payload to the gateway path unchanged', async () => {
    await service.request({ method: 'foo', x: 1 });
    expect(http.post).toHaveBeenCalledWith('gateway/', { method: 'foo', x: 1 });
  });

  it('status builds the result envelope with injected credentials', async () => {
    await service.status('ORDER-42');
    expect(http.post).toHaveBeenCalledWith('gateway/', {
      method: 'result',
      payeeId: 'payee-1',
      login: 'login-1',
      password: 'secret-1',
      shopOrderNumber: 'ORDER-42',
    });
  });

  it('status throws ConfigError when PORTMONE_PAYEE_ID is missing', async () => {
    delete process.env.PORTMONE_PAYEE_ID;
    await expect(service.status('ORDER-42')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('status throws ConfigError when PORTMONE_LOGIN is missing', async () => {
    delete process.env.PORTMONE_LOGIN;
    await expect(service.status('ORDER-42')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('status throws ConfigError when PORTMONE_PASSWORD is missing', async () => {
    delete process.env.PORTMONE_PASSWORD;
    await expect(service.status('ORDER-42')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('paymentLink merges payee_id with params and makes no network call', () => {
    const link = service.paymentLink({ amount: '100.00', description: 'Test' });
    expect(link).toEqual({
      url: 'https://www.portmone.com.ua/gateway/',
      method: 'POST',
      fields: { payee_id: 'payee-1', amount: '100.00', description: 'Test' },
    });
    expect(http.post).not.toHaveBeenCalled();
    expect(http.buildUrl).toHaveBeenCalledWith('gateway/');
  });

  it('paymentLink throws ConfigError when PORTMONE_PAYEE_ID is missing', () => {
    delete process.env.PORTMONE_PAYEE_ID;
    expect(() => service.paymentLink({ amount: '5' })).toThrow(ConfigError);
    expect(http.buildUrl).not.toHaveBeenCalled();
  });

  it('request returns the parsed JSON from the gateway', async () => {
    http.post.mockResolvedValueOnce({ status: 'PAYED' });
    const res = await service.request<{ status: string }>({ method: 'result' });
    expect(res).toEqual({ status: 'PAYED' });
  });
});
