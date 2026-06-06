import { CliError, ConfigError } from '@ua-cli/core';
import { CallsCommand } from './calls.command';
import { CallbackCommand } from './callback.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    calls: jest.fn().mockResolvedValue({ data: [{ id: 1 }] }),
    callback: jest.fn().mockResolvedValue({ status: 'ok' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CallsCommand', () => {
  it('parses --props JSON and forwards it to calls()', async () => {
    const { api, out } = mocks();
    const cmd = new CallsCommand(api as never, out as never);
    await cmd.run([], { props: '{"date_from":"2026-01-01"}' });
    expect(api.calls).toHaveBeenCalledWith({ date_from: '2026-01-01' });
    expect(out.print).toHaveBeenCalledWith({ data: [{ id: 1 }] }, { raw: undefined });
  });

  it('defaults to empty filters when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.calls).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.calls).not.toHaveBeenCalled();
  });
});

describe('CallbackCommand', () => {
  it('refuses without --confirm (exit code 3) and does not initiate the call', async () => {
    const { api, out } = mocks();
    const cmd = new CallbackCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"to":"380441234567"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.callback).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new CallbackCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.callback).not.toHaveBeenCalled();
  });

  it('initiates the callback when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new CallbackCommand(api as never, out as never);
    await cmd.run([], { props: '{"from":"380501112233","to":"380441234567"}', confirm: true });
    expect(api.callback).toHaveBeenCalledWith({ from: '380501112233', to: '380441234567' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['post', '/calls/list'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/calls/list', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/calls/list'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/calls/list', {});
  });

  it('throws ConfigError on an invalid HTTP method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/x'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['POST', '/x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
