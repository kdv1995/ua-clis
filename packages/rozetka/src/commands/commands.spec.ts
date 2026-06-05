import { CliError, ConfigError } from '@ua-cli/core';
import { LoginCommand } from './login.command';
import { ItemsSearchCommand } from './items-search.command';
import { OrderGetCommand } from './order-get.command';
import { OrderUpdateCommand } from './order-update.command';
import { BusinessTypesCommand } from './business-types.command';
import { LogoutCommand } from './logout.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    login: jest.fn().mockResolvedValue('tok-123'),
    logout: jest.fn().mockResolvedValue({ ok: true }),
    getBusinessTypes: jest.fn().mockResolvedValue([{ id: 1 }]),
    searchItems: jest.fn().mockResolvedValue({ content: [] }),
    getOrder: jest.fn().mockResolvedValue({ id: 42 }),
    updateOrder: jest.fn().mockResolvedValue({ id: 42, updated: true }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('LoginCommand', () => {
  it('logs in and prints the access token', async () => {
    const { api, out } = mocks();
    const cmd = new LoginCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.login).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ access_token: 'tok-123' }, { raw: undefined });
  });
});

describe('LogoutCommand', () => {
  it('logs out and prints the response', async () => {
    const { api, out } = mocks();
    const cmd = new LogoutCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.logout).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: true });
  });
});

describe('BusinessTypesCommand', () => {
  it('fetches business types and prints them', async () => {
    const { api, out } = mocks();
    const cmd = new BusinessTypesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getBusinessTypes).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith([{ id: 1 }], { raw: undefined });
  });
});

describe('ItemsSearchCommand', () => {
  it('maps flags to service params', async () => {
    const { api, out } = mocks();
    const cmd = new ItemsSearchCommand(api as never, out as never);
    await cmd.run([], {
      page: 2,
      active: 1,
      sort: 'price',
      name: 'phone',
      text: 'pixel',
      catalog: '80004',
      priceFrom: 100,
      priceTo: 500,
    });
    expect(api.searchItems).toHaveBeenCalledWith({
      page: 2,
      itemActive: 1,
      sort: 'price',
      productName: 'phone',
      findByText: 'pixel',
      catalogId: '80004',
      priceFrom: 100,
      priceTo: 500,
    });
    expect(out.print).toHaveBeenCalled();
  });

  it('passes undefined for omitted filters', async () => {
    const { api, out } = mocks();
    const cmd = new ItemsSearchCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.searchItems).toHaveBeenCalledWith({
      page: undefined,
      itemActive: undefined,
      sort: undefined,
      productName: undefined,
      findByText: undefined,
      catalogId: undefined,
      priceFrom: undefined,
      priceTo: undefined,
    });
  });
});

describe('OrderGetCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new OrderGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getOrder).not.toHaveBeenCalled();
  });

  it('fetches the order when an id is provided', async () => {
    const { api, out } = mocks();
    const cmd = new OrderGetCommand(api as never, out as never);
    await cmd.run(['42'], {});
    expect(api.getOrder).toHaveBeenCalledWith('42');
    expect(out.print).toHaveBeenCalledWith({ id: 42 }, { raw: undefined });
  });
});

describe('OrderUpdateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new OrderUpdateCommand(api as never, out as never);
    try {
      await cmd.run(['42'], { props: '{"purchases":[]}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.updateOrder).not.toHaveBeenCalled();
  });

  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new OrderUpdateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{"x":1}', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new OrderUpdateCommand(api as never, out as never);
    await expect(cmd.run(['42'], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrderUpdateCommand(api as never, out as never);
    await expect(
      cmd.run(['42'], { props: '{bad', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('updates the order when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new OrderUpdateCommand(api as never, out as never);
    await cmd.run(['42'], { props: '{"purchases":[{"id":1,"quantity":3}]}', confirm: true });
    expect(api.updateOrder).toHaveBeenCalledWith('42', {
      purchases: [{ id: 1, quantity: 3 }],
    });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON as query for GET and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', 'items/search'], { props: '{"page":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', 'items/search', { page: 1 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', 'sites/logout'], {});
    expect(api.call).toHaveBeenCalledWith('POST', 'sites/logout', {});
  });

  it('throws ConfigError on an unsupported method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', 'x'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
