import { CliError, ConfigError } from '@ua-cli/core';
import { OrdersCommand } from './orders.command';
import { OrderCommand } from './order.command';
import { OrderCreateCommand } from './order-create.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    orders: jest.fn().mockResolvedValue({ data: [{ id: 1 }] }),
    order: jest.fn().mockResolvedValue({ id: 7 }),
    createOrder: jest.fn().mockResolvedValue({ id: 9 }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('OrdersCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":20}' });
    expect(api.orders).toHaveBeenCalledWith({ limit: 20 });
    expect(out.print).toHaveBeenCalledWith({ data: [{ id: 1 }] }, { raw: undefined });
  });

  it('defaults to empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.orders).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.orders).not.toHaveBeenCalled();
  });
});

describe('OrderCommand', () => {
  it('fetches a single order by id', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCommand(api as never, out as never);
    await cmd.run(['7'], {});
    expect(api.order).toHaveBeenCalledWith('7');
    expect(out.print).toHaveBeenCalledWith({ id: 7 }, { raw: undefined });
  });
});

describe('OrderCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"source_id":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createOrder).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.createOrder).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.createOrder).not.toHaveBeenCalled();
  });

  it('creates the order when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"source_id":1}', confirm: true });
    expect(api.createOrder).toHaveBeenCalledWith({ source_id: 1 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('uppercases the method and forwards method/path/props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/order'], { props: '{"limit":5}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/order', { limit: 5 });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/buyer'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/buyer', {});
  });

  it('throws ConfigError on an invalid HTTP method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['PATCH', '/order'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/order'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
