import { CliError, ConfigError } from '@ua-cli/core';
import { LoginCommand } from './login.command';
import { ProductsExportCommand } from './products-export.command';
import { UsersExportCommand } from './users-export.command';
import { OrdersGetCommand } from './orders-get.command';
import { OrdersSaveCommand } from './orders-save.command';
import { ProductsImportCommand } from './products-import.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    login: jest.fn().mockResolvedValue('tok'),
    exportProducts: jest.fn().mockResolvedValue({ products: [] }),
    exportUsers: jest.fn().mockResolvedValue({ users: [] }),
    getOrders: jest.fn().mockResolvedValue({ orders: [] }),
    saveOrders: jest.fn().mockResolvedValue({ saved: 1 }),
    importProducts: jest.fn().mockResolvedValue({ imported: 1 }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('LoginCommand', () => {
  it('logs in and prints the token', async () => {
    const { api, out } = mocks();
    const cmd = new LoginCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.login).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ token: 'tok' }, { raw: undefined });
  });
});

describe('ProductsExportCommand', () => {
  it('parses --props and exports', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsExportCommand(api as never, out as never);
    await cmd.run([], { props: '{"format":"json"}' });
    expect(api.exportProducts).toHaveBeenCalledWith({ format: 'json' });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to empty props when omitted', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsExportCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.exportProducts).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsExportCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.exportProducts).not.toHaveBeenCalled();
  });
});

describe('UsersExportCommand', () => {
  it('exports users with parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new UsersExportCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":10}' });
    expect(api.exportUsers).toHaveBeenCalledWith({ limit: 10 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new UsersExportCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'not-json' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('OrdersGetCommand', () => {
  it('gets orders with parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersGetCommand(api as never, out as never);
    await cmd.run([], { props: '{"status":"new"}' });
    expect(api.getOrders).toHaveBeenCalledWith({ status: 'new' });
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersGetCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('OrdersSaveCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSaveCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSaveCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"orders":[]}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.saveOrders).not.toHaveBeenCalled();
  });

  it('saves when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSaveCommand(api as never, out as never);
    await cmd.run([], { props: '{"orders":[{"id":1}]}', confirm: true });
    expect(api.saveOrders).toHaveBeenCalledWith({ orders: [{ id: 1 }] });
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new OrdersSaveCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});

describe('ProductsImportCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsImportCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsImportCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"products":[]}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.importProducts).not.toHaveBeenCalled();
  });

  it('imports when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsImportCommand(api as never, out as never);
    await cmd.run([], { props: '{"products":[{"article":"A1"}]}', confirm: true });
    expect(api.importProducts).toHaveBeenCalledWith({ products: [{ article: 'A1' }] });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsImportCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});

describe('CallCommand', () => {
  it('requires a <path> argument', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    try {
      await cmd.run(['orders/get'], { props: '{"a":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.call).not.toHaveBeenCalled();
  });

  it('normalizes the path and forwards parsed props when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/orders/get/'], { props: '{"a":1}', confirm: true });
    expect(api.call).toHaveBeenCalledWith('orders/get/', { a: 1 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['custom/endpoint'], { confirm: true });
    expect(api.call).toHaveBeenCalledWith('custom/endpoint/', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['m'], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
