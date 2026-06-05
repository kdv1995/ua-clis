import { CliError, ConfigError } from '@ua-cli/core';
import { MeCommand } from './me.command';
import { CategoriesCommand } from './categories.command';
import { CategoryAttributesCommand } from './category-attributes.command';
import { CitiesCommand } from './cities.command';
import { AdvertsListCommand } from './adverts-list.command';
import { AdvertGetCommand } from './advert-get.command';
import { AdvertCreateCommand } from './advert-create.command';
import { AdvertUpdateCommand } from './advert-update.command';
import { AdvertDeleteCommand } from './advert-delete.command';
import { AdvertCommandCommand } from './advert-command.command';
import { MessagesListCommand } from './messages-list.command';
import { MessageSendCommand } from './message-send.command';
import { BalanceCommand } from './balance.command';
import { AdvertStatsCommand } from './advert-stats.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getMe: jest.fn().mockResolvedValue({ id: 1 }),
    getCategories: jest.fn().mockResolvedValue({ data: [] }),
    getCategoryAttributes: jest.fn().mockResolvedValue({ data: [] }),
    getCities: jest.fn().mockResolvedValue({ data: [] }),
    listAdverts: jest.fn().mockResolvedValue({ data: [] }),
    getAdvert: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    createAdvert: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    updateAdvert: jest.fn().mockResolvedValue({ data: { id: 1 } }),
    deleteAdvert: jest.fn().mockResolvedValue({}),
    advertCommand: jest.fn().mockResolvedValue({ data: {} }),
    listMessages: jest.fn().mockResolvedValue({ data: [] }),
    sendMessage: jest.fn().mockResolvedValue({ data: {} }),
    getBalance: jest.fn().mockResolvedValue({ data: {} }),
    getAdvertStatistics: jest.fn().mockResolvedValue({ data: {} }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('read-only commands', () => {
  it('MeCommand prints the user', async () => {
    const { api, out } = mocks();
    await new MeCommand(api as never, out as never).run([], {});
    expect(api.getMe).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ id: 1 }, { raw: undefined });
  });

  it('CategoriesCommand lists categories', async () => {
    const { api, out } = mocks();
    await new CategoriesCommand(api as never, out as never).run([], { raw: true });
    expect(api.getCategories).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ data: [] }, { raw: true });
  });

  it('CitiesCommand lists cities', async () => {
    const { api, out } = mocks();
    await new CitiesCommand(api as never, out as never).run([], {});
    expect(api.getCities).toHaveBeenCalled();
  });

  it('BalanceCommand shows balance', async () => {
    const { api, out } = mocks();
    await new BalanceCommand(api as never, out as never).run([], {});
    expect(api.getBalance).toHaveBeenCalled();
  });

  it('CategoryAttributesCommand forwards the id', async () => {
    const { api, out } = mocks();
    await new CategoryAttributesCommand(api as never, out as never).run(['123'], {});
    expect(api.getCategoryAttributes).toHaveBeenCalledWith('123');
  });

  it('CategoryAttributesCommand requires an id', async () => {
    const { api, out } = mocks();
    await expect(
      new CategoryAttributesCommand(api as never, out as never).run([], {}),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.getCategoryAttributes).not.toHaveBeenCalled();
  });

  it('AdvertGetCommand forwards the id', async () => {
    const { api, out } = mocks();
    await new AdvertGetCommand(api as never, out as never).run(['7'], {});
    expect(api.getAdvert).toHaveBeenCalledWith('7');
  });

  it('AdvertGetCommand requires an id', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertGetCommand(api as never, out as never).run([], {}),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('AdvertStatsCommand forwards the id', async () => {
    const { api, out } = mocks();
    await new AdvertStatsCommand(api as never, out as never).run(['7'], {});
    expect(api.getAdvertStatistics).toHaveBeenCalledWith('7');
  });

  it('AdvertsListCommand forwards pagination and filters', async () => {
    const { api, out } = mocks();
    await new AdvertsListCommand(api as never, out as never).run([], {
      offset: 10,
      limit: 5,
      categoryId: 3,
      status: 'active',
    });
    expect(api.listAdverts).toHaveBeenCalledWith({
      offset: 10,
      limit: 5,
      categoryId: 3,
      status: 'active',
    });
  });

  it('MessagesListCommand forwards threadId and pagination', async () => {
    const { api, out } = mocks();
    await new MessagesListCommand(api as never, out as never).run(['th-1'], { limit: 20 });
    expect(api.listMessages).toHaveBeenCalledWith('th-1', { offset: undefined, limit: 20 });
  });

  it('MessagesListCommand requires a threadId', async () => {
    const { api, out } = mocks();
    await expect(
      new MessagesListCommand(api as never, out as never).run([], {}),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('AdvertCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new AdvertCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"title":"x"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createAdvert).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertCreateCommand(api as never, out as never).run([], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertCreateCommand(api as never, out as never).run([], {
        props: '{bad',
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('creates the advert when confirmed', async () => {
    const { api, out } = mocks();
    await new AdvertCreateCommand(api as never, out as never).run([], {
      props: '{"title":"x"}',
      confirm: true,
    });
    expect(api.createAdvert).toHaveBeenCalledWith({ title: 'x' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('AdvertUpdateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new AdvertUpdateCommand(api as never, out as never);
    try {
      await cmd.run(['9'], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.updateAdvert).not.toHaveBeenCalled();
  });

  it('requires an id and --props', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertUpdateCommand(api as never, out as never).run([], { props: '{}', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    await expect(
      new AdvertUpdateCommand(api as never, out as never).run(['9'], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('updates the advert when confirmed', async () => {
    const { api, out } = mocks();
    await new AdvertUpdateCommand(api as never, out as never).run(['9'], {
      props: '{"price":1}',
      confirm: true,
    });
    expect(api.updateAdvert).toHaveBeenCalledWith('9', { price: 1 });
  });
});

describe('AdvertDeleteCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new AdvertDeleteCommand(api as never, out as never);
    try {
      await cmd.run(['9'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.deleteAdvert).not.toHaveBeenCalled();
  });

  it('requires an id', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertDeleteCommand(api as never, out as never).run([], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('deletes the advert when confirmed', async () => {
    const { api, out } = mocks();
    await new AdvertDeleteCommand(api as never, out as never).run(['9'], { confirm: true });
    expect(api.deleteAdvert).toHaveBeenCalledWith('9');
  });
});

describe('AdvertCommandCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new AdvertCommandCommand(api as never, out as never);
    try {
      await cmd.run(['9', 'activate'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.advertCommand).not.toHaveBeenCalled();
  });

  it('rejects an invalid command value with ConfigError', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertCommandCommand(api as never, out as never).run(['9', 'explode'], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.advertCommand).not.toHaveBeenCalled();
  });

  it('requires both id and command', async () => {
    const { api, out } = mocks();
    await expect(
      new AdvertCommandCommand(api as never, out as never).run(['9'], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('changes status when confirmed', async () => {
    const { api, out } = mocks();
    await new AdvertCommandCommand(api as never, out as never).run(['9', 'finish'], {
      confirm: true,
    });
    expect(api.advertCommand).toHaveBeenCalledWith('9', 'finish');
  });
});

describe('MessageSendCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new MessageSendCommand(api as never, out as never);
    try {
      await cmd.run(['th-1'], { text: 'hi' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.sendMessage).not.toHaveBeenCalled();
  });

  it('requires a threadId and --text', async () => {
    const { api, out } = mocks();
    await expect(
      new MessageSendCommand(api as never, out as never).run([], { text: 'hi', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    await expect(
      new MessageSendCommand(api as never, out as never).run(['th-1'], { confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('sends when confirmed', async () => {
    const { api, out } = mocks();
    await new MessageSendCommand(api as never, out as never).run(['th-1'], {
      text: 'hello',
      confirm: true,
    });
    expect(api.sendMessage).toHaveBeenCalledWith('th-1', 'hello');
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path/body', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['post', 'adverts'], {
      props: '{"a":1}',
    });
    expect(api.call).toHaveBeenCalledWith('POST', 'adverts', { body: { a: 1 } });
  });

  it('defaults to an undefined body when --props is omitted', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['GET', 'users/me'], {});
    expect(api.call).toHaveBeenCalledWith('GET', 'users/me', { body: undefined });
  });

  it('requires both method and path', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['GET'], {}),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['FETCH', 'users/me'], {}),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['POST', 'adverts'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});
