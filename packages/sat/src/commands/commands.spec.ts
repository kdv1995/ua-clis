import { CliError, ConfigError } from '@ua-cli/core';
import { ReferencesCommand } from './references.command';
import { CalculateCommand } from './calculate.command';
import { TrackingCommand } from './tracking.command';
import { WaybillCreateCommand } from './waybill-create.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    references: jest.fn().mockResolvedValue([{ name: 'Київ' }]),
    calculate: jest.fn().mockResolvedValue({ cost: 70 }),
    tracking: jest.fn().mockResolvedValue({ status: 'delivered' }),
    createWaybill: jest.fn().mockResolvedValue({ number: 'SAT1' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('ReferencesCommand', () => {
  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new ReferencesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.references).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalledWith([{ name: 'Київ' }], { raw: undefined });
  });

  it('parses --props JSON into the query filters', async () => {
    const { api, out } = mocks();
    const cmd = new ReferencesCommand(api as never, out as never);
    await cmd.run([], { props: '{"region":"Київська"}', raw: true });
    expect(api.references).toHaveBeenCalledWith({ region: 'Київська' });
    expect(out.print).toHaveBeenCalledWith([{ name: 'Київ' }], { raw: true });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ReferencesCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.references).not.toHaveBeenCalled();
  });
});

describe('CalculateCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new CalculateCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.calculate).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CalculateCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'nope' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.calculate).not.toHaveBeenCalled();
  });

  it('parses the body and calls calculate', async () => {
    const { api, out } = mocks();
    const cmd = new CalculateCommand(api as never, out as never);
    await cmd.run([], { props: '{"weight":2}' });
    expect(api.calculate).toHaveBeenCalledWith({ weight: 2 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('TrackingCommand', () => {
  it('requires a number argument', async () => {
    const { api, out } = mocks();
    const cmd = new TrackingCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.tracking).not.toHaveBeenCalled();
  });

  it('tracks the shipment when given a number', async () => {
    const { api, out } = mocks();
    const cmd = new TrackingCommand(api as never, out as never);
    await cmd.run(['SAT123'], {});
    expect(api.tracking).toHaveBeenCalledWith('SAT123');
    expect(out.print).toHaveBeenCalledWith({ status: 'delivered' }, { raw: undefined });
  });
});

describe('WaybillCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createWaybill).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.createWaybill).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.createWaybill).not.toHaveBeenCalled();
  });

  it('creates the waybill when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"x":1}', confirm: true });
    expect(api.createWaybill).toHaveBeenCalledWith({ x: 1 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('forwards an uppercased method, path, and parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/clients/api/cities'], { props: '{"region":"X"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/clients/api/cities', { region: 'X' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/clients/api/cities'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/clients/api/cities', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/clients/api/cities'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/clients/api/cities'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
