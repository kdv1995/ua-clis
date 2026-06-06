import { ConfigError } from '@ua-cli/core';
import { RatesCommand } from './rates.command';
import { HistoryCommand } from './history.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    rates: jest.fn().mockResolvedValue({ ok: true }),
    history: jest.fn().mockResolvedValue({ ok: true }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('RatesCommand', () => {
  it('passes coursid through to the service (undefined → service default)', async () => {
    const { api, out } = mocks();
    const cmd = new RatesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.rates).toHaveBeenCalledWith({ coursid: undefined });
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: undefined });
  });

  it('forwards an explicit coursid', async () => {
    const { api, out } = mocks();
    const cmd = new RatesCommand(api as never, out as never);
    await cmd.run([], { coursid: 11 });
    expect(api.rates).toHaveBeenCalledWith({ coursid: 11 });
  });
});

describe('HistoryCommand', () => {
  it('forwards the date to the service', async () => {
    const { api, out } = mocks();
    const cmd = new HistoryCommand(api as never, out as never);
    await cmd.run([], { date: '01.12.2024' });
    expect(api.history).toHaveBeenCalledWith('01.12.2024');
  });

  it('throws ConfigError when --date is missing and does not call the service', async () => {
    const { api, out } = mocks();
    const cmd = new HistoryCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.history).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/p24api/pubinfo?json&exchange'], { props: '{"coursid":11}' });
    expect(api.call).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', { coursid: 11 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/p24api/pubinfo?json&exchange'], {});
    expect(api.call).toHaveBeenCalledWith('/p24api/pubinfo?json&exchange', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
