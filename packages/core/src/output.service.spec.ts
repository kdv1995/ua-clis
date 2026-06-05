import { OutputService } from './output.service';
import { ApiError, ConfigError } from './errors';

function makeSink() {
  const chunks: string[] = [];
  return {
    stream: { write: (s: string) => chunks.push(s) } as unknown as NodeJS.WritableStream,
    text: () => chunks.join(''),
  };
}

describe('OutputService', () => {
  it('prints pretty JSON to stdout by default', () => {
    const out = makeSink();
    const err = makeSink();
    const service = new OutputService(out.stream, err.stream);
    service.print({ a: 1 });
    expect(out.text()).toBe('{\n  "a": 1\n}\n');
    expect(err.text()).toBe('');
  });

  it('prints compact JSON when raw is set', () => {
    const out = makeSink();
    const service = new OutputService(out.stream, makeSink().stream);
    service.print({ a: 1, b: 2 }, { raw: true });
    expect(out.text()).toBe('{"a":1,"b":2}\n');
  });

  it('writes a normalized ApiError payload to stderr', () => {
    const out = makeSink();
    const err = makeSink();
    const service = new OutputService(out.stream, err.stream);
    service.printError(new ApiError('boom', 500, { detail: 'x' }, { method: 'GET', url: 'u' }));
    const payload = JSON.parse(err.text());
    expect(payload).toMatchObject({
      name: 'ApiError',
      error: 'boom',
      status: 500,
      body: { detail: 'x' },
    });
    expect(out.text()).toBe('');
  });

  it('normalizes a ConfigError without status fields', () => {
    const err = makeSink();
    const service = new OutputService(makeSink().stream, err.stream);
    service.printError(new ConfigError('missing TOKEN'));
    const payload = JSON.parse(err.text());
    expect(payload).toEqual({ name: 'ConfigError', error: 'missing TOKEN' });
  });

  it('routes diagnostics to stderr', () => {
    const out = makeSink();
    const err = makeSink();
    const service = new OutputService(out.stream, err.stream);
    service.info('hello');
    expect(err.text()).toBe('hello\n');
    expect(out.text()).toBe('');
  });
});
