import { ApiError, ConfigError } from '@ua-cli/core';
import { AdmtoolsService } from './admtools.service';

describe('AdmtoolsService', () => {
  let http: { request: jest.Mock };
  let service: AdmtoolsService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, ADMTOOLS_TOKEN: 'tok-123' };
    http = {
      request: jest.fn().mockResolvedValue({ result: true, response: { ok: 1 }, messages: [] }),
    };
    service = new AdmtoolsService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('call() POSTs a form body with Bearer + urlencoded headers to the action path', async () => {
    const env = await service.call('billing/balance_get');
    expect(env).toEqual({ result: true, response: { ok: 1 }, messages: [] });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'billing/balance_get/',
      query: {},
      rawBody: '',
      headers: {
        Authorization: 'Bearer tok-123',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  });

  it('call() trims surrounding slashes from the action and re-appends a trailing slash', async () => {
    await service.call('/dns/list/');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'dns/list/' }),
    );
  });

  it('call() throws ConfigError when ADMTOOLS_TOKEN is missing', async () => {
    delete process.env.ADMTOOLS_TOKEN;
    await expect(service.call('billing/balance_get')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('call() fails loud (ApiError) when the envelope reports result:false, surfacing messages', async () => {
    http.request.mockResolvedValueOnce({ result: false, messages: ['Domain is invalid'] });
    await expect(service.checkDomain('bad')).rejects.toMatchObject({
      name: 'ApiError',
      message: expect.stringContaining('Domain is invalid'),
    });
  });

  it('call() flattens object-shaped messages ({error:[...]}) into the error message', async () => {
    http.request.mockResolvedValueOnce({
      result: false,
      response: [],
      messages: { error: ['Домен недоступний'] },
    });
    await expect(service.checkDomain('taken.com')).rejects.toMatchObject({
      name: 'ApiError',
      message: expect.stringContaining('Домен недоступний'),
    });
  });

  it('call() passes through un-enveloped responses (no result field) unchanged', async () => {
    // e.g. domain/prices returns raw data with no { result } wrapper.
    const raw = { ac: { UAH: { registration: 3270 } } };
    http.request.mockResolvedValueOnce(raw);
    await expect(service.domainPrices()).resolves.toEqual(raw);
  });

  it('services()/plans() send the required type param to get_services/get_plans', async () => {
    await service.services('hosting');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'get_services/', rawBody: 'type=hosting' }),
    );
    await service.plans('vps');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'get_plans/', rawBody: 'type=vps' }),
    );
  });

  it('dnsNameservers() sends domain_id; hostingAccounts()/mailList() are param-free', async () => {
    await service.dnsNameservers(7);
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'dns/nameservers_list/', rawBody: 'domain_id=7' }),
    );
    await service.hostingAccounts();
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'hosting/account/list/', rawBody: '' }),
    );
    await service.mailList();
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'mail/list/', rawBody: '' }),
    );
  });

  it('checkDomain() sends the domain as a form field', async () => {
    await service.checkDomain('example.com.ua');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'domain/check/',
        rawBody: 'domain=example.com.ua',
      }),
    );
  });

  it('dnsRecords() sends domain_id', async () => {
    await service.dnsRecords(42);
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'dns/records_list/', rawBody: 'domain_id=42' }),
    );
  });

  it('addDnsRecord() upper-cases the type, defaults priority to 0, and url-encodes values', async () => {
    await service.addDnsRecord({ domainId: 5, type: 'a', record: '@', data: '1.2.3.4' });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'dns/record_add/',
        rawBody: 'domain_id=5&type=A&record=%40&data=1.2.3.4&priority=0',
      }),
    );
  });

  it('deleteDnsRecord() sends subdomain_id', async () => {
    await service.deleteDnsRecord(900);
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'dns/record_delete/', rawBody: 'subdomain_id=900' }),
    );
  });

  it('addForeignDomain() sends domain_name', async () => {
    await service.addForeignDomain('test.xyz');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        path: 'dns/add_foreign_domain/',
        rawBody: 'domain_name=test.xyz',
      }),
    );
  });

  it('call() encodes array params with PHP-style key[] notation', async () => {
    await service.call('some/action', { ids: [1, 2, 3] });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ rawBody: 'ids%5B%5D=1&ids%5B%5D=2&ids%5B%5D=3' }),
    );
  });

  it('propagates upstream ApiError from the HttpClient unchanged', async () => {
    http.request.mockReset();
    http.request.mockRejectedValueOnce(
      new ApiError('HTTP 503', 503, undefined, { method: 'POST', url: 'x' }),
    );
    await expect(service.balance()).rejects.toMatchObject({ name: 'ApiError', status: 503 });
  });
});
