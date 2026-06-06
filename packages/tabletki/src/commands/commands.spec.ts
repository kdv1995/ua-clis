import { CliError, ConfigError } from '@ua-cli/core';
import { OrdersCommand } from './orders.command';
import { OrdersByDateCommand } from './orders-by-date.command';
import { StatusSetCommand } from './status-set.command';
import { DeliveryServicesCommand } from './delivery-services.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    orders: jest.fn().mockResolvedValue([{ id: 'o1' }]),
    ordersByDate: jest.fn().mockResolvedValue([{ id: 'o2' }]),
    setStatus: jest.fn().mockResolvedValue({ ok: true }),
    deliveryServices: jest.fn().mockResolvedValue([{ name: 'np' }]),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('OrdersCommand', () => {
  it('parses --props JSON and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":5}', raw: true });
    expect(api.orders).toHaveBeenCalledWith({ limit: 5 });
    expect(out.print).toHaveBeenCalledWith([{ id: 'o1' }], { raw: true });
  });

  it('defaults to empty props when --props is omitted', async () => {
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

describe('OrdersByDateCommand', () => {
  it('forwards branchId and dateStr and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersByDateCommand(api as never, out as never);
    await cmd.run(['b1', '2026-06-06'], {});
    expect(api.ordersByDate).toHaveBeenCalledWith('b1', '2026-06-06');
    expect(out.print).toHaveBeenCalledWith([{ id: 'o2' }], { raw: undefined });
  });
});

describe('DeliveryServicesCommand', () => {
  it('lists delivery services and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new DeliveryServicesCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.deliveryServices).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith([{ name: 'np' }], { raw: true });
  });
});

describe('StatusSetCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new StatusSetCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"orderId":"o1","status":5}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.setStatus).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new StatusSetCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.setStatus).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new StatusSetCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.setStatus).not.toHaveBeenCalled();
  });

  it('updates the status when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new StatusSetCommand(api as never, out as never);
    await cmd.run([], { props: '{"orderId":"o1","status":5}', confirm: true });
    expect(api.setStatus).toHaveBeenCalledWith({ orderId: 'o1', status: 5 });
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/Orders'], { props: '{"branchID":"b1"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/api/Orders', { branchID: 'b1' });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/Delivery/services'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/api/Delivery/services', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/api/Orders'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
