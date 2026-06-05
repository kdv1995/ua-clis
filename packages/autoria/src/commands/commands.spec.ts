import { ConfigError } from '@ua-cli/core';
import { InfoCommand } from './info.command';
import { AdCommand } from './ad.command';
import { AdOptionsCommand } from './ad-options.command';
import { VinCommand } from './vin.command';
import { AveragePriceCommand } from './average-price.command';
import { SearchCommand } from './search.command';
import { CategoriesCommand } from './categories.command';
import { MarksCommand } from './marks.command';
import { ModelsCommand } from './models.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getInfo: jest.fn().mockResolvedValue({ id: 1 }),
    getAd: jest.fn().mockResolvedValue({ id: 1 }),
    getAdOptions: jest.fn().mockResolvedValue([{ opt: 'abs' }]),
    getByVin: jest.fn().mockResolvedValue({ vin: 'X' }),
    getAveragePrice: jest.fn().mockResolvedValue({ arithmeticMean: 9000 }),
    search: jest.fn().mockResolvedValue({ result: { search_result: { ids: [] } } }),
    getCategories: jest.fn().mockResolvedValue([{ name: 'Легкові' }]),
    getMarks: jest.fn().mockResolvedValue([{ name: 'Audi' }]),
    getModels: jest.fn().mockResolvedValue([{ name: 'A4' }]),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('InfoCommand', () => {
  it('requires an autoId argument', async () => {
    const { api, out } = mocks();
    const cmd = new InfoCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getInfo).not.toHaveBeenCalled();
  });

  it('fetches info and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new InfoCommand(api as never, out as never);
    await cmd.run(['123'], { raw: true });
    expect(api.getInfo).toHaveBeenCalledWith('123');
    expect(out.print).toHaveBeenCalledWith({ id: 1 }, { raw: true });
  });
});

describe('AdCommand', () => {
  it('requires an advertisementId', async () => {
    const { api, out } = mocks();
    const cmd = new AdCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getAd).not.toHaveBeenCalled();
  });

  it('fetches the ad when given an id', async () => {
    const { api, out } = mocks();
    const cmd = new AdCommand(api as never, out as never);
    await cmd.run(['555'], {});
    expect(api.getAd).toHaveBeenCalledWith('555');
    expect(out.print).toHaveBeenCalledWith({ id: 1 }, { raw: undefined });
  });
});

describe('AdOptionsCommand', () => {
  it('requires an advertisementId', async () => {
    const { api, out } = mocks();
    const cmd = new AdOptionsCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('fetches options when given an id', async () => {
    const { api, out } = mocks();
    const cmd = new AdOptionsCommand(api as never, out as never);
    await cmd.run(['555'], {});
    expect(api.getAdOptions).toHaveBeenCalledWith('555');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('VinCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new VinCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getByVin).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new VinCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.getByVin).not.toHaveBeenCalled();
  });

  it('parses the body and calls getByVin', async () => {
    const { api, out } = mocks();
    const cmd = new VinCommand(api as never, out as never);
    await cmd.run([], { props: '{"langId":4,"period":1}' });
    expect(api.getByVin).toHaveBeenCalledWith({ langId: 4, period: 1 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('AveragePriceCommand', () => {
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

  it('parses the body and calls getAveragePrice', async () => {
    const { api, out } = mocks();
    const cmd = new AveragePriceCommand(api as never, out as never);
    await cmd.run([], { props: '{"params":{"categoryId":1}}' });
    expect(api.getAveragePrice).toHaveBeenCalledWith({ params: { categoryId: 1 } });
  });
});

describe('SearchCommand', () => {
  it('defaults to an empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.search).toHaveBeenCalledWith({});
  });

  it('parses --props JSON into the search query', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { props: '{"category_id":1,"page":0}' });
    expect(api.search).toHaveBeenCalledWith({ category_id: 1, page: 0 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{oops' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CategoriesCommand', () => {
  it('lists categories', async () => {
    const { api, out } = mocks();
    const cmd = new CategoriesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getCategories).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalled();
  });
});

describe('MarksCommand', () => {
  it('requires a categoryId', async () => {
    const { api, out } = mocks();
    const cmd = new MarksCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getMarks).not.toHaveBeenCalled();
  });

  it('lists marks for a category', async () => {
    const { api, out } = mocks();
    const cmd = new MarksCommand(api as never, out as never);
    await cmd.run(['1'], {});
    expect(api.getMarks).toHaveBeenCalledWith('1');
  });
});

describe('ModelsCommand', () => {
  it('requires both categoryId and markId', async () => {
    const { api, out } = mocks();
    const cmd = new ModelsCommand(api as never, out as never);
    await expect(cmd.run(['1'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getModels).not.toHaveBeenCalled();
  });

  it('lists models for a category/mark pair', async () => {
    const { api, out } = mocks();
    const cmd = new ModelsCommand(api as never, out as never);
    await cmd.run(['1', '79'], {});
    expect(api.getModels).toHaveBeenCalledWith('1', '79');
  });
});

describe('CallCommand', () => {
  it('forwards an uppercased method, path, and parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/auto/info'], { props: '{"auto_id":"9"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/auto/info', { auto_id: '9' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/auto/categories'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/auto/categories', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/auto/info'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/auto/info'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
