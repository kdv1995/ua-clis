import { ApiError, ConfigError } from '@ua-cli/core';
import { JoobleService, JoobleSearchResponse } from './jooble.service';

function ok(): JoobleSearchResponse {
  return { totalCount: 0, jobs: [] };
}

describe('JoobleService', () => {
  let http: { post: jest.Mock };
  let service: JoobleService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, JOOBLE_API_KEY: 'test-key' };
    http = { post: jest.fn().mockResolvedValue(ok()) };
    service = new JoobleService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('search posts to /api/{key} with the keywords body', async () => {
    await service.search({ keywords: 'developer' });
    expect(http.post).toHaveBeenCalledWith('api/test-key', { keywords: 'developer' });
  });

  it('search includes location and stringifies page when provided', async () => {
    await service.search({ keywords: 'qa', location: 'Kyiv', page: 2 });
    expect(http.post).toHaveBeenCalledWith('api/test-key', {
      keywords: 'qa',
      location: 'Kyiv',
      page: '2',
    });
  });

  it('search omits location and page when not provided', async () => {
    await service.search({ keywords: 'devops' });
    const [, body] = http.post.mock.calls[0];
    expect(body).not.toHaveProperty('location');
    expect(body).not.toHaveProperty('page');
  });

  it('embeds the API key from the environment into the request path', async () => {
    process.env.JOOBLE_API_KEY = 'abc123';
    await service.search({ keywords: 'node' });
    expect(http.post).toHaveBeenCalledWith('api/abc123', expect.any(Object));
  });

  it('throws ConfigError when the API key env var is missing', async () => {
    delete process.env.JOOBLE_API_KEY;
    await expect(service.search({ keywords: 'x' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('request posts an arbitrary body to /api/{key}', async () => {
    await service.request({ keywords: 'rust', radius: '50', ResultOnPage: 20 });
    expect(http.post).toHaveBeenCalledWith('api/test-key', {
      keywords: 'rust',
      radius: '50',
      ResultOnPage: 20,
    });
  });

  it('request also requires the API key env var', async () => {
    delete process.env.JOOBLE_API_KEY;
    await expect(service.request({ keywords: 'x' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('propagates upstream ApiError from the HTTP client', async () => {
    http.post.mockRejectedValueOnce(
      new ApiError('HTTP 401 from POST', 401, { message: 'bad key' }, {
        method: 'POST',
        url: 'api/test-key',
      }),
    );
    await expect(service.search({ keywords: 'x' })).rejects.toBeInstanceOf(ApiError);
  });

  it('returns the parsed search response unchanged', async () => {
    http.post.mockResolvedValueOnce({ totalCount: 1, jobs: [{ title: 'Dev' }] });
    const res = await service.search({ keywords: 'dev' });
    expect(res).toEqual({ totalCount: 1, jobs: [{ title: 'Dev' }] });
  });
});
