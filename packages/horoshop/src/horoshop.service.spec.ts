import { ApiError, ConfigError } from '@ua-cli/core';
import { HoroshopService } from './horoshop.service';

describe('HoroshopService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: HoroshopService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      HOROSHOP_DOMAIN: 'https://shop.example',
      HOROSHOP_LOGIN: 'user',
      HOROSHOP_PASSWORD: 'pass',
    };
    delete process.env.HOROSHOP_TOKEN;
    http = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      request: jest.fn(),
    };
    service = new HoroshopService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  describe('login', () => {
    it('POSTs credentials to auth/ and extracts a nested token', async () => {
      http.post.mockResolvedValueOnce({ response: { token: 'tok-nested' } });
      const token = await service.login();
      expect(token).toBe('tok-nested');
      expect(http.post).toHaveBeenCalledWith('auth/', { login: 'user', password: 'pass' });
    });

    it('extracts a top-level token shape', async () => {
      http.post.mockResolvedValueOnce({ token: 'tok-flat' });
      await expect(service.login()).resolves.toBe('tok-flat');
    });

    it('throws ApiError when the login response has no token', async () => {
      http.post.mockResolvedValueOnce({ response: {} });
      await expect(service.login()).rejects.toBeInstanceOf(ApiError);
    });

    it('throws ConfigError when HOROSHOP_LOGIN is missing', async () => {
      delete process.env.HOROSHOP_LOGIN;
      await expect(service.login()).rejects.toBeInstanceOf(ConfigError);
      expect(http.post).not.toHaveBeenCalled();
    });
  });

  describe('token resolution', () => {
    it('prefers HOROSHOP_TOKEN and never calls login', async () => {
      process.env.HOROSHOP_TOKEN = 'env-token';
      await expect(service.token()).resolves.toBe('env-token');
      expect(http.post).not.toHaveBeenCalled();
    });

    it('logs in once and caches the token across calls', async () => {
      http.post
        .mockResolvedValueOnce({ response: { token: 'cached' } }) // login
        .mockResolvedValue({ ok: true }); // subsequent endpoint calls
      const first = await service.token();
      const second = await service.token();
      expect(first).toBe('cached');
      expect(second).toBe('cached');
      // auth/ called exactly once despite two token() resolutions
      const authCalls = http.post.mock.calls.filter((c) => c[0] === 'auth/');
      expect(authCalls).toHaveLength(1);
    });
  });

  describe('authenticated endpoints', () => {
    it('injects the logged-in token into the export/products body', async () => {
      http.post
        .mockResolvedValueOnce({ token: 'tok' }) // login
        .mockResolvedValueOnce({ products: [] }); // export
      await service.exportProducts({ format: 'json' });
      expect(http.post).toHaveBeenNthCalledWith(2, 'export/products/', {
        token: 'tok',
        format: 'json',
      });
    });

    it('uses HOROSHOP_TOKEN directly in the body when set (no login)', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      http.post.mockResolvedValueOnce({ orders: [] });
      await service.getOrders({ status: 'new' });
      expect(http.post).toHaveBeenCalledTimes(1);
      expect(http.post).toHaveBeenCalledWith('orders/get/', { token: 'direct', status: 'new' });
    });

    it('saveOrders posts to orders/save/ with token + payload', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      http.post.mockResolvedValueOnce({ saved: 1 });
      await service.saveOrders({ orders: [{ id: 5 }] });
      expect(http.post).toHaveBeenCalledWith('orders/save/', {
        token: 'direct',
        orders: [{ id: 5 }],
      });
    });

    it('importProducts posts to import/products/ with token + payload', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      http.post.mockResolvedValueOnce({ imported: 2 });
      await service.importProducts({ products: [{ article: 'A1' }] });
      expect(http.post).toHaveBeenCalledWith('import/products/', {
        token: 'direct',
        products: [{ article: 'A1' }],
      });
    });

    it('exportUsers posts to users/export/ with token', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      http.post.mockResolvedValueOnce({ users: [] });
      await service.exportUsers();
      expect(http.post).toHaveBeenCalledWith('users/export/', { token: 'direct' });
    });

    it('throws ConfigError when HOROSHOP_DOMAIN is missing', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      delete process.env.HOROSHOP_DOMAIN;
      await expect(service.getOrders()).rejects.toBeInstanceOf(ConfigError);
      expect(http.post).not.toHaveBeenCalled();
    });

    it('propagates upstream ApiError from the HttpClient', async () => {
      process.env.HOROSHOP_TOKEN = 'direct';
      http.post.mockRejectedValueOnce(
        new ApiError('HTTP 401 from POST orders/get/', 401, { error: 'bad token' }, {
          method: 'POST',
          url: 'orders/get/',
        }),
      );
      await expect(service.getOrders()).rejects.toMatchObject({
        name: 'ApiError',
        status: 401,
      });
    });
  });
});
