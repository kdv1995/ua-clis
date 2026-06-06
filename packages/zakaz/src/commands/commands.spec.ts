import { ConfigError } from '@ua-cli/core';
import { StoresCommand } from './stores.command';
import { StoreCommand } from './store.command';
import { CategoriesCommand } from './categories.command';
import { ProductsCommand } from './products.command';
import { SlotsCommand } from './slots.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    stores: jest.fn().mockResolvedValue([]),
    store: jest.fn().mockResolvedValue({}),
    categories: jest.fn().mockResolvedValue([]),
    products: jest.fn().mockResolvedValue([]),
    slots: jest.fn().mockResolvedValue({}),
    call: jest.fn().mockResolvedValue([]),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('StoresCommand', () => {
  it('calls stores() and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new StoresCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.stores).toHaveBeenCalledWith();
    expect(out.print).toHaveBeenCalledWith([], { raw: undefined });
  });
});

describe('StoreCommand', () => {
  it('forwards the id argument', async () => {
    const { api, out } = mocks();
    const cmd = new StoreCommand(api as never, out as never);
    await cmd.run(['48215631'], { raw: true });
    expect(api.store).toHaveBeenCalledWith('48215631');
    expect(out.print).toHaveBeenCalledWith({}, { raw: true });
  });
});

describe('CategoriesCommand', () => {
  it('forwards the storeId argument', async () => {
    const { api, out } = mocks();
    const cmd = new CategoriesCommand(api as never, out as never);
    await cmd.run(['48215631'], {});
    expect(api.categories).toHaveBeenCalledWith('48215631');
  });
});

describe('ProductsCommand', () => {
  it('parses --props JSON and forwards the storeId and props', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsCommand(api as never, out as never);
    await cmd.run(['48215631'], { props: '{"category":"4347503","page":2}' });
    expect(api.products).toHaveBeenCalledWith('48215631', {
      category: '4347503',
      page: 2,
    });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsCommand(api as never, out as never);
    await cmd.run(['48215631'], {});
    expect(api.products).toHaveBeenCalledWith('48215631', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ProductsCommand(api as never, out as never);
    await expect(cmd.run(['48215631'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('SlotsCommand', () => {
  it('forwards the storeId argument', async () => {
    const { api, out } = mocks();
    const cmd = new SlotsCommand(api as never, out as never);
    await cmd.run(['48215631'], {});
    expect(api.slots).toHaveBeenCalledWith('48215631');
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/stores/48215631/products/'], { props: '{"page":2}' });
    expect(api.call).toHaveBeenCalledWith('/stores/48215631/products/', { page: 2 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/stores/'], {});
    expect(api.call).toHaveBeenCalledWith('/stores/', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['/stores/'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
