import { CliError, ConfigError } from '@ua-cli/core';
import { CitiesCommand } from './cities.command';
import { WarehousesCommand } from './warehouses.command';
import { CalculateCommand } from './calculate.command';
import { TrackingCommand } from './tracking.command';
import { ReceiptCreateCommand } from './receipt-create.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    cities: jest.fn().mockResolvedValue({ ok: true }),
    warehouses: jest.fn().mockResolvedValue({ ok: true }),
    calculate: jest.fn().mockResolvedValue({ cost: 100 }),
    tracking: jest.fn().mockResolvedValue({ status: 'in_transit' }),
    createReceipt: jest.fn().mockResolvedValue({ number: 'TTN-1' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CitiesCommand', () => {
  it('lists cities with parsed --props', async () => {
    const { api, out } = mocks();
    const cmd = new CitiesCommand(api as never, out as never);
    await cmd.run([], { props: '{"FindByString":"Kyiv"}' });
    expect(api.cities).toHaveBeenCalledWith({ FindByString: 'Kyiv' });
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: undefined });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CitiesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.cities).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CitiesCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.cities).not.toHaveBeenCalled();
  });
});

describe('WarehousesCommand', () => {
  it('lists warehouses with parsed --props', async () => {
    const { api, out } = mocks();
    const cmd = new WarehousesCommand(api as never, out as never);
    await cmd.run([], { props: '{"cityId":5}' });
    expect(api.warehouses).toHaveBeenCalledWith({ cityId: 5 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new WarehousesCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'not json' })).rejects.toBeInstanceOf(ConfigError);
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
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('calculates cost when --props is valid', async () => {
    const { api, out } = mocks();
    const cmd = new CalculateCommand(api as never, out as never);
    await cmd.run([], { props: '{"weight":3}' });
    expect(api.calculate).toHaveBeenCalledWith({ weight: 3 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('TrackingCommand', () => {
  it('tracks by number argument', async () => {
    const { api, out } = mocks();
    const cmd = new TrackingCommand(api as never, out as never);
    await cmd.run(['TTN-123'], {});
    expect(api.tracking).toHaveBeenCalledWith('TTN-123');
    expect(out.print).toHaveBeenCalledWith({ status: 'in_transit' }, { raw: undefined });
  });

  it('requires a number argument', async () => {
    const { api, out } = mocks();
    const cmd = new TrackingCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.tracking).not.toHaveBeenCalled();
  });
});

describe('ReceiptCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"cityId":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createReceipt).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.createReceipt).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.createReceipt).not.toHaveBeenCalled();
  });

  it('creates the receipt when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"cityId":1,"weight":2}', confirm: true });
    expect(api.createReceipt).toHaveBeenCalledWith({ cityId: 1, weight: 2 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method + path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/v4/Public/cities'], { props: '{"FindByString":"Lviv"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/api/v4/Public/cities', {
      FindByString: 'Lviv',
    });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/v4/Public/cities'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/api/v4/Public/cities', {});
  });

  it('requires both method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(
      cmd.run(['GET', '/api/v4/Public/cities'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});
