import { ApiError, ConfigError } from '@ua-cli/core';
import { SendpulseService } from './sendpulse.service';

describe('SendpulseService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: SendpulseService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      SENDPULSE_CLIENT_ID: 'cid',
      SENDPULSE_CLIENT_SECRET: 'secret',
    };
    http = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      // First request() (token) returns an access_token; later calls return data.
      request: jest
        .fn()
        .mockResolvedValueOnce({ access_token: 'minted-abc' })
        .mockResolvedValue({ data: [] }),
    };
    service = new SendpulseService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('token() POSTs client_credentials to /oauth/access_token and returns the minted token', async () => {
    const token = await service.token();
    expect(token).toBe('minted-abc');
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'oauth/access_token',
      body: {
        grant_type: 'client_credentials',
        client_id: 'cid',
        client_secret: 'secret',
      },
    });
  });

  it('token() caches the minted token: the signin endpoint is hit once across two calls', async () => {
    const first = await service.token();
    const second = await service.token();
    expect(first).toBe('minted-abc');
    expect(second).toBe('minted-abc');
    // Exactly one request total — the token POST — and no second signin.
    expect(http.request).toHaveBeenCalledTimes(1);
  });

  it('token() throws ConfigError when client credentials are missing', async () => {
    delete process.env.SENDPULSE_CLIENT_ID;
    delete process.env.SENDPULSE_CLIENT_SECRET;
    await expect(service.token()).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('token() throws ApiError when the token endpoint omits access_token', async () => {
    http.request.mockReset();
    http.request.mockResolvedValueOnce({});
    await expect(service.token()).rejects.toBeInstanceOf(ApiError);
  });

  it('balance() mints a token then GETs /balance with the Bearer header', async () => {
    const res = await service.balance();
    expect(res).toEqual({ data: [] });
    // 1st call: token POST. 2nd call: the authenticated GET /balance.
    expect(http.request).toHaveBeenNthCalledWith(1, {
      method: 'POST',
      path: 'oauth/access_token',
      body: {
        grant_type: 'client_credentials',
        client_id: 'cid',
        client_secret: 'secret',
      },
    });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'balance',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('addressBooks() GETs /addressbooks with the Bearer header', async () => {
    await service.addressBooks();
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'addressbooks',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('sendSms() POSTs phones/body to /sms/send with the Bearer header', async () => {
    await service.sendSms({ phones: ['+380501112233'], body: 'hi' });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'sms/send',
      body: { phones: ['+380501112233'], body: 'hi' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('sendSms() includes the sender only when provided', async () => {
    await service.sendSms({ phones: ['+380501112233'], body: 'hi', sender: 'Brand' });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'sms/send',
      body: { phones: ['+380501112233'], body: 'hi', sender: 'Brand' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('call() sends GET props as query and POST props as body, both authenticated', async () => {
    await service.call('GET', 'addressbooks', { limit: 10 });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'addressbooks',
      query: { limit: 10 },
      headers: { Authorization: 'Bearer minted-abc' },
    });

    await service.call('POST', 'sms/send', { foo: 'bar' });
    expect(http.request).toHaveBeenNthCalledWith(3, {
      method: 'POST',
      path: 'sms/send',
      body: { foo: 'bar' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('propagates upstream ApiError from the HttpClient unchanged', async () => {
    http.request.mockReset();
    http.request
      .mockResolvedValueOnce({ access_token: 'minted-abc' })
      .mockRejectedValueOnce(
        new ApiError('HTTP 403 forbidden', 403, { error: 'nope' }, { method: 'GET', url: 'x' }),
      );
    await expect(service.balance()).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });

  it('balance(currency) targets /balance/{currency}', async () => {
    await service.balance('UAH');
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'balance/UAH',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('createEmailCampaign() base64-encodes the body and uses snake_case keys', async () => {
    await service.createEmailCampaign({
      senderName: 'N',
      senderEmail: 'e@x.com',
      subject: 'S',
      body: '<b>hi</b>',
      listId: '42',
      name: 'camp',
    });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'campaigns',
      body: {
        sender_name: 'N',
        sender_email: 'e@x.com',
        subject: 'S',
        body: Buffer.from('<b>hi</b>', 'utf8').toString('base64'),
        list_id: '42',
        name: 'camp',
      },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('addToBlacklist() base64-encodes the comma-joined emails', async () => {
    await service.addToBlacklist(['a@x.com', 'b@y.com'], 'spam');
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'blacklist',
      body: {
        emails: Buffer.from('a@x.com,b@y.com', 'utf8').toString('base64'),
        comment: 'spam',
      },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('smtpSend() base64-encodes html and nests the email object', async () => {
    await service.smtpSend({
      subject: 'S',
      from: { name: 'Brand', email: 'no@reply.com' },
      to: [{ email: 'u@x.com' }],
      html: '<p>hi</p>',
      text: 'hi',
    });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'smtp/emails',
      body: {
        email: {
          subject: 'S',
          from: { name: 'Brand', email: 'no@reply.com' },
          to: [{ email: 'u@x.com' }],
          html: Buffer.from('<p>hi</p>', 'utf8').toString('base64'),
          text: 'hi',
        },
      },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('crmDeals() POSTs to the crm/v1-prefixed get-list path', async () => {
    await service.crmDeals({ limit: 5 });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'crm/v1/deals/get-list',
      body: { limit: 5 },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('eduSchools() GETs the edu/public/v1-prefixed path', async () => {
    await service.eduSchools();
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'edu/public/v1/schools',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('chatbotFlows() resolves a channel alias to its path prefix', async () => {
    await service.chatbotFlows('tg');
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'telegram/flows',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('sendChatbotMessage() posts contact_id + message to the channel send path', async () => {
    await service.sendChatbotMessage('wa', 'c1', { type: 'text', text: 'hi' });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'whatsapp/contacts/send',
      body: { contact_id: 'c1', message: { type: 'text', text: 'hi' } },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('rejects an unknown chatbot channel before making any request', () => {
    expect(() => service.chatbotFlows('nope')).toThrow(ApiError);
    expect(http.request).not.toHaveBeenCalled();
  });
});
