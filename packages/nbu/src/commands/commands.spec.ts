import { ConfigError } from '@ua-cli/core';
import { RatesCommand } from './rates.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    rates: jest.fn().mockResolvedValue([{ cc: 'USD', rate: 41.5 }]),
    call: jest.fn().mockResolvedValue([{ cc: 'USD', rate: 41.5 }]),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('RatesCommand', () => {
  it('requests all current rates when no flags are given', async () => {
    const { api, out } = mocks();
    const cmd = new RatesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.rates).toHaveBeenCalledWith({ code: undefined, date: undefined });
    expect(out.print).toHaveBeenCalledWith([{ cc: 'USD', rate: 41.5 }], { raw: undefined });
  });

  it('forwards --code and --date to the service', async () => {
    const { api, out } = mocks();
    const cmd = new RatesCommand(api as never, out as never);
    await cmd.run([], { code: 'usd', date: '20240101' });
    expect(api.rates).toHaveBeenCalledWith({ code: 'usd', date: '20240101' });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/NBUStatService/v1/statdirectory/exchange?json'], {
      props: '{"valcode":"eur"}',
    });
    expect(api.call).toHaveBeenCalledWith('/NBUStatService/v1/statdirectory/exchange?json', {
      valcode: 'eur',
    });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/NBUStatService/v1/statdirectory/exchangenew?json'], {});
    expect(api.call).toHaveBeenCalledWith('/NBUStatService/v1/statdirectory/exchangenew?json', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
