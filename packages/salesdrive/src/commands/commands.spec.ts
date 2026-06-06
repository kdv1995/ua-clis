import { CliError, ConfigError } from '@ua-cli/core';
import { OrdersCommand } from './orders.command';
import { OrderCommand } from './order.command';
import { OrderAddCommand } from './order-add.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    orders: jest.fn().mockResolvedValue({ status: 'success', data: [] }),
    order: jest.fn().mockResolvedValue({ status: 'success', data: { id: 1 } }),
    orderAdd: jest.fn().mockResolvedValue({ status: 'success', data: { id: 7 } }),
    call: jest.fn().mockResolvedValue({ status: 'success' }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('OrdersCommand', () => {
  it('parses --props and forwards them to orders', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await cmd.run([], { props: '{"page":2}' });
    expect(api.orders).toHaveBeenCalledWith({ page: 2 });
    expect(out.print).toHaveBeenCalledWith({ status: 'success', data: [] }, { raw: undefined });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.orders).toHaveBeenCalledWith({});
  });
});

describe('OrderCommand', () => {
  it('fetches an order by id', async () => {
    const { api, out } = mocks();
    const cmd = new OrderCommand(api as never, out as never);
    await cmd.run(['42'], {});
    expect(api.order).toHaveBeenCalledWith('42');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('OrderAddCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new OrderAddCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.orderAdd).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new OrderAddCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.orderAdd).not.toHaveBeenCalled();
  });

  it('creates the order when confirmed, forwarding parsed props as data', async () => {
    const { api, out } = mocks();
    const cmd = new OrderAddCommand(api as never, out as never);
    await cmd.run([], { props: '{"x":1}', confirm: true });
    expect(api.orderAdd).toHaveBeenCalledWith({ x: 1 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('uppercases the method and forwards method/path/props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['post', '/api/order/list/'], { props: '{"page":1}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/api/order/list/', { page: 1 });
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
    await expect(cmd.run(['GET', '/x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
