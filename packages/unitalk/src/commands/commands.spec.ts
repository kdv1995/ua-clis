import { CliError, ConfigError } from '@ua-cli/core';
import { CallDirectCommand } from './call-direct.command';
import { TtsCommand } from './tts.command';
import { AnalyticsCommand } from './analytics.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    callDirect: jest.fn().mockResolvedValue({ callId: 'c1' }),
    tts: jest.fn().mockResolvedValue({ audioId: 'a1' }),
    analytics: jest.fn().mockResolvedValue({ report: [] }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CallDirectCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new CallDirectCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"to":"0671234567"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.callDirect).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new CallDirectCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.callDirect).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallDirectCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true, props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('places the call when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new CallDirectCommand(api as never, out as never);
    await cmd.run([], { confirm: true, props: '{"from":"044","to":"067"}' });
    expect(api.callDirect).toHaveBeenCalledWith({ from: '044', to: '067' });
    expect(out.print).toHaveBeenCalledWith({ callId: 'c1' }, { raw: undefined });
  });
});

describe('TtsCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new TtsCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new TtsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('synthesizes speech from the --props body (no --confirm needed)', async () => {
    const { api, out } = mocks();
    const cmd = new TtsCommand(api as never, out as never);
    await cmd.run([], { props: '{"text":"Привіт"}' });
    expect(api.tts).toHaveBeenCalledWith({ text: 'Привіт' });
    expect(out.print).toHaveBeenCalledWith({ audioId: 'a1' }, { raw: undefined });
  });
});

describe('AnalyticsCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new AnalyticsCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new AnalyticsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('creates the report from the --props filters', async () => {
    const { api, out } = mocks();
    const cmd = new AnalyticsCommand(api as never, out as never);
    await cmd.run([], { props: '{"dateFrom":"2026-01-01"}' });
    expect(api.analytics).toHaveBeenCalledWith({ dateFrom: '2026-01-01' });
  });
});

describe('CallCommand', () => {
  it('uppercases the method, parses --props JSON and forwards them', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['post', '/calls/history'], { props: '{"limit":10}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/calls/history', { limit: 10 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/calls/history'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/calls/history', {});
  });

  it('requires method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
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
