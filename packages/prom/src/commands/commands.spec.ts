import { CliError, ConfigError } from '@ua-cli/core';
import { ProductsListCommand } from './products-list.command';
import { ProductGetCommand } from './product-get.command';
import { ProductByExternalCommand } from './product-by-external.command';
import { ProductsEditCommand } from './products-edit.command';
import { OrdersListCommand } from './orders-list.command';
import { OrderGetCommand } from './order-get.command';
import { OrdersSetStatusCommand } from './orders-set-status.command';
import { ClientsListCommand } from './clients-list.command';
import { ClientGetCommand } from './client-get.command';
import { PaymentOptionsCommand } from './payment-options.command';
import { DeliveryOptionsCommand } from './delivery-options.command';
import { MessagesListCommand } from './messages-list.command';
import { GroupsListCommand } from './groups-list.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    listProducts: jest.fn().mockResolvedValue({ products: [] }),
    getProduct: jest.fn().mockResolvedValue({ id: 1 }),
    getProductByExternalId: jest.fn().mockResolvedValue({ id: 1 }),
    editProducts: jest.fn().mockResolvedValue({ processed_ids: [1] }),
    listOrders: jest.fn().mockResolvedValue({ orders: [] }),
    getOrder: jest.fn().mockResolvedValue({ id: 1 }),
    setOrderStatus: jest.fn().mockResolvedValue({ status: 'success' }),
    listClients: jest.fn().mockResolvedValue({ clients: [] }),
    getClient: jest.fn().mockResolvedValue({ id: 1 }),
    listPaymentOptions: jest.fn().mockResolvedValue({ payment_options: [] }),
    listDeliveryOptions: jest.fn().mockResolvedValue({ delivery_options: [] }),
    listMessages: jest.fn().mockResolvedValue({ messages: [] }),
    listGroups: jest.fn().mockResolvedValue({ groups: [] }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('ProductsListCommand', () => {
  it('forwards pagination/group options and prints', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsListCommand(api as never, out as never);
    await cmd.run([], { limit: 50, lastId: 10, groupId: 3 });
    expect(api.listProducts).toHaveBeenCalledWith({ limit: 50, lastId: 10, groupId: 3 });
    expect(out.print).toHaveBeenCalledWith({ products: [] }, { raw: undefined });
  });
});

describe('ProductGetCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new ProductGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getProduct).not.toHaveBeenCalled();
  });

  it('fetches the product by id', async () => {
    const { api, out } = mocks();
    const cmd = new ProductGetCommand(api as never, out as never);
    await cmd.run(['abc'], {});
    expect(api.getProduct).toHaveBeenCalledWith('abc');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('ProductByExternalCommand', () => {
  it('requires an external id argument', async () => {
    const { api, out } = mocks();
    const cmd = new ProductByExternalCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('fetches the product by external id', async () => {
    const { api, out } = mocks();
    const cmd = new ProductByExternalCommand(api as never, out as never);
    await cmd.run(['SKU-9'], {});
    expect(api.getProductByExternalId).toHaveBeenCalledWith('SKU-9');
  });
});

describe('ProductsEditCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsEditCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('rejects --props that is not a JSON array', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsEditCommand(api as never, out as never);
    await expect(
      cmd.run([], { props: '{"id":1}', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.editProducts).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsEditCommand(api as never, out as never);
    await expect(
      cmd.run([], { props: '[bad', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsEditCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '[{"id":1}]' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.editProducts).not.toHaveBeenCalled();
  });

  it('edits products when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsEditCommand(api as never, out as never);
    await cmd.run([], { props: '[{"id":1,"price":9}]', confirm: true });
    expect(api.editProducts).toHaveBeenCalledWith([{ id: 1, price: 9 }]);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('OrdersListCommand', () => {
  it('forwards status/date filters', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersListCommand(api as never, out as never);
    await cmd.run([], { limit: 20, status: 'received', dateFrom: 'a', dateTo: 'b' });
    expect(api.listOrders).toHaveBeenCalledWith({
      limit: 20,
      lastId: undefined,
      status: 'received',
      dateFrom: 'a',
      dateTo: 'b',
    });
  });
});

describe('OrderGetCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new OrderGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('fetches the order by id', async () => {
    const { api, out } = mocks();
    const cmd = new OrderGetCommand(api as never, out as never);
    await cmd.run(['777'], {});
    expect(api.getOrder).toHaveBeenCalledWith('777');
  });
});

describe('OrdersSetStatusCommand', () => {
  it('requires --ids', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSetStatusCommand(api as never, out as never);
    await expect(
      cmd.run([], { status: 'delivered', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('requires --status', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSetStatusCommand(api as never, out as never);
    await expect(
      cmd.run([], { ids: [1], confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSetStatusCommand(api as never, out as never);
    try {
      await cmd.run([], { ids: [1, 2], status: 'delivered' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.setOrderStatus).not.toHaveBeenCalled();
  });

  it('sets status when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSetStatusCommand(api as never, out as never);
    await cmd.run([], { ids: [1, 2], status: 'delivered', confirm: true });
    expect(api.setOrderStatus).toHaveBeenCalledWith([1, 2], 'delivered');
    expect(out.print).toHaveBeenCalled();
  });

  it('parses a comma-separated --ids list into numbers', () => {
    const { api, out } = mocks();
    const cmd = new OrdersSetStatusCommand(api as never, out as never);
    expect(cmd.parseIds('1, 2,3')).toEqual([1, 2, 3]);
  });
});

describe('ClientsListCommand', () => {
  it('forwards pagination options', async () => {
    const { api, out } = mocks();
    const cmd = new ClientsListCommand(api as never, out as never);
    await cmd.run([], { limit: 30, lastId: 100 });
    expect(api.listClients).toHaveBeenCalledWith({ limit: 30, lastId: 100 });
  });
});

describe('ClientGetCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new ClientGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('fetches the client by id', async () => {
    const { api, out } = mocks();
    const cmd = new ClientGetCommand(api as never, out as never);
    await cmd.run(['42'], {});
    expect(api.getClient).toHaveBeenCalledWith('42');
  });
});

describe('PaymentOptionsCommand', () => {
  it('lists payment options', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentOptionsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.listPaymentOptions).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalled();
  });
});

describe('DeliveryOptionsCommand', () => {
  it('lists delivery options', async () => {
    const { api, out } = mocks();
    const cmd = new DeliveryOptionsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.listDeliveryOptions).toHaveBeenCalled();
  });
});

describe('MessagesListCommand', () => {
  it('forwards the limit', async () => {
    const { api, out } = mocks();
    const cmd = new MessagesListCommand(api as never, out as never);
    await cmd.run([], { limit: 15 });
    expect(api.listMessages).toHaveBeenCalledWith({ limit: 15 });
  });
});

describe('GroupsListCommand', () => {
  it('lists groups', async () => {
    const { api, out } = mocks();
    const cmd = new GroupsListCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.listGroups).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'products/list'], { props: '{"limit":5}' });
    expect(api.call).toHaveBeenCalledWith('GET', 'products/list', { limit: 5 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'groups/list'], {});
    expect(api.call).toHaveBeenCalledWith('GET', 'groups/list', {});
  });

  it('requires method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(
      cmd.run(['POST', 'x'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});
