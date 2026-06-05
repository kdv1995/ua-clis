import { CliError, ConfigError } from '@ua-cli/core';
import { CompanyCommand } from './company.command';
import { SearchCommand } from './search.command';
import { RegistrationActionsCommand } from './registration-actions.command';
import { CourtCommand } from './court.command';
import { VehicleCommand } from './vehicle.command';
import { RealtyCommand } from './realty.command';
import { SanctionsCommand } from './sanctions.command';
import { SubscribeCommand } from './subscribe.command';
import { UnsubscribeCommand } from './unsubscribe.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getCompany: jest.fn().mockResolvedValue({ id: '1' }),
    search: jest.fn().mockResolvedValue({ items: [] }),
    getRegistrationActions: jest.fn().mockResolvedValue({ items: [] }),
    getCourtDecisions: jest.fn().mockResolvedValue({ items: [] }),
    getVehicle: jest.fn().mockResolvedValue({ items: [] }),
    getRealty: jest.fn().mockResolvedValue({ items: [] }),
    getSanctions: jest.fn().mockResolvedValue({ items: [] }),
    createSubscription: jest.fn().mockResolvedValue({ id: 'sub-1' }),
    deleteSubscription: jest.fn().mockResolvedValue({ deleted: true }),
    request: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CompanyCommand', () => {
  it('looks up a company by code and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['12345678'], {});
    expect(api.getCompany).toHaveBeenCalledWith('12345678');
    expect(out.print).toHaveBeenCalledWith({ id: '1' }, { raw: undefined });
  });

  it('requires a code argument', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getCompany).not.toHaveBeenCalled();
  });
});

describe('SearchCommand', () => {
  it('requires --query', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.search).not.toHaveBeenCalled();
  });

  it('searches with the provided query', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { query: 'Ромашка' });
    expect(api.search).toHaveBeenCalledWith('Ромашка');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('RegistrationActionsCommand', () => {
  it('passes parsed --props as the query and defaults to {}', async () => {
    const { api, out } = mocks();
    const cmd = new RegistrationActionsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getRegistrationActions).toHaveBeenCalledWith({});
    await cmd.run([], { props: '{"code":"99"}' });
    expect(api.getRegistrationActions).toHaveBeenCalledWith({ code: '99' });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new RegistrationActionsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CourtCommand', () => {
  it('forwards parsed --props', async () => {
    const { api, out } = mocks();
    const cmd = new CourtCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":3}' });
    expect(api.getCourtDecisions).toHaveBeenCalledWith({ limit: 3 });
  });
});

describe('VehicleCommand', () => {
  it('forwards parsed --props', async () => {
    const { api, out } = mocks();
    const cmd = new VehicleCommand(api as never, out as never);
    await cmd.run([], { props: '{"number":"AA0000AA"}' });
    expect(api.getVehicle).toHaveBeenCalledWith({ number: 'AA0000AA' });
  });
});

describe('RealtyCommand', () => {
  it('forwards parsed --props', async () => {
    const { api, out } = mocks();
    const cmd = new RealtyCommand(api as never, out as never);
    await cmd.run([], { props: '{"code":"123"}' });
    expect(api.getRealty).toHaveBeenCalledWith({ code: '123' });
  });
});

describe('SanctionsCommand', () => {
  it('forwards parsed --props and defaults to {}', async () => {
    const { api, out } = mocks();
    const cmd = new SanctionsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getSanctions).toHaveBeenCalledWith({});
  });
});

describe('SubscribeCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new SubscribeCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"type":"company"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createSubscription).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new SubscribeCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.createSubscription).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SubscribeCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });

  it('creates the subscription when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new SubscribeCommand(api as never, out as never);
    await cmd.run([], { props: '{"type":"company","code":"123"}', confirm: true });
    expect(api.createSubscription).toHaveBeenCalledWith({ type: 'company', code: '123' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('UnsubscribeCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new UnsubscribeCommand(api as never, out as never);
    try {
      await cmd.run(['sub-1'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.deleteSubscription).not.toHaveBeenCalled();
  });

  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new UnsubscribeCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.deleteSubscription).not.toHaveBeenCalled();
  });

  it('deletes the subscription when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new UnsubscribeCommand(api as never, out as never);
    await cmd.run(['sub-42'], { confirm: true });
    expect(api.deleteSubscription).toHaveBeenCalledWith('sub-42');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('sends GET props as query parameters', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'vehicle'], { props: '{"number":"AA0000AA"}' });
    expect(api.request).toHaveBeenCalledWith(
      'GET',
      'vehicle',
      { number: 'AA0000AA' },
      undefined,
    );
  });

  it('sends POST props as the request body', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['post', 'subscriptions'], { props: '{"type":"company"}' });
    expect(api.request).toHaveBeenCalledWith('POST', 'subscriptions', {}, { type: 'company' });
  });

  it('requires both method and path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('rejects unsupported HTTP methods with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', 'company/1'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'company/1'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
