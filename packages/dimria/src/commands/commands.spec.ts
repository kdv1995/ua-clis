import { ConfigError } from '@ua-cli/core';
import { InfoCommand } from './info.command';
import { SearchCommand } from './search.command';
import { AveragePriceCommand } from './average-price.command';
import { StatesCommand } from './states.command';
import { CitiesCommand } from './cities.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getInfo: jest.fn().mockResolvedValue({ id: 1 }),
    search: jest.fn().mockResolvedValue({ items: [] }),
    averagePrice: jest.fn().mockResolvedValue({ avg: 100 }),
    getStates: jest.fn().mockResolvedValue([{ stateId: 10 }]),
    getCities: jest.fn().mockResolvedValue([{ cityId: 1 }]),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('InfoCommand', () => {
  it('fetches by id and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new InfoCommand(api as never, out as never);
    await cmd.run(['12345'], {});
    expect(api.getInfo).toHaveBeenCalledWith('12345');
    expect(out.print).toHaveBeenCalledWith({ id: 1 }, { raw: undefined });
  });

  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new InfoCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getInfo).not.toHaveBeenCalled();
  });
});

describe('SearchCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { props: '{"state_id":10,"page":0}' });
    expect(api.search).toHaveBeenCalledWith({ state_id: 10, page: 0 });
    expect(out.print).toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.search).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('AveragePriceCommand', () => {
  it('parses --props JSON and forwards it', async () => {
    const { api, out } = mocks();
    const cmd = new AveragePriceCommand(api as never, out as never);
    await cmd.run([], { props: '{"state_id":10}' });
    expect(api.averagePrice).toHaveBeenCalledWith({ state_id: 10 });
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new AveragePriceCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new AveragePriceCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'nope' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('StatesCommand', () => {
  it('lists states and prints them', async () => {
    const { api, out } = mocks();
    const cmd = new StatesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getStates).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith([{ stateId: 10 }], { raw: undefined });
  });
});

describe('CitiesCommand', () => {
  it('lists cities for a state', async () => {
    const { api, out } = mocks();
    const cmd = new CitiesCommand(api as never, out as never);
    await cmd.run(['10'], {});
    expect(api.getCities).toHaveBeenCalledWith('10');
  });

  it('requires a stateId argument', async () => {
    const { api, out } = mocks();
    const cmd = new CitiesCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getCities).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('uppercases the method and forwards method/path/props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/dom/price'], { props: '{"state_id":10}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/dom/price', { state_id: 10 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/dom/states'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/dom/states', {});
  });

  it('requires both method and path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('rejects an unsupported method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/dom/states'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/dom/states'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
