import { CliError, ConfigError } from '@ua-cli/core';
import { ClientInfoCommand } from './client-info.command';
import { StatementCommand } from './statement.command';
import { CurrencyCommand } from './currency.command';
import { SetWebhookCommand } from './set-webhook.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    clientInfo: jest.fn().mockResolvedValue({ accounts: [] }),
    statement: jest.fn().mockResolvedValue({ list: [] }),
    currency: jest.fn().mockResolvedValue([{ currencyCodeA: 840 }]),
    setWebhook: jest.fn().mockResolvedValue({ status: 'ok' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('ClientInfoCommand', () => {
  it('fetches client info and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new ClientInfoCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.clientInfo).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ accounts: [] }, { raw: undefined });
  });
});

describe('CurrencyCommand', () => {
  it('fetches public currency rates (no token guard)', async () => {
    const { api, out } = mocks();
    const cmd = new CurrencyCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.currency).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith([{ currencyCodeA: 840 }], { raw: true });
  });
});

describe('StatementCommand', () => {
  it('requires account, from and to', async () => {
    const { api, out } = mocks();
    const cmd = new StatementCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.statement).not.toHaveBeenCalled();
  });

  it('throws ConfigError when from/to are not integers', async () => {
    const { api, out } = mocks();
    const cmd = new StatementCommand(api as never, out as never);
    await expect(cmd.run(['0', 'x', '2'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.statement).not.toHaveBeenCalled();
  });

  it('forwards account/from/to to the API', async () => {
    const { api, out } = mocks();
    const cmd = new StatementCommand(api as never, out as never);
    await cmd.run(['0', '1700000000', '1700100000'], {});
    expect(api.statement).toHaveBeenCalledWith('0', 1700000000, 1700100000);
    expect(out.print).toHaveBeenCalledWith({ list: [] }, { raw: undefined });
  });
});

describe('SetWebhookCommand', () => {
  it('requires --url', async () => {
    const { api, out } = mocks();
    const cmd = new SetWebhookCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.setWebhook).not.toHaveBeenCalled();
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new SetWebhookCommand(api as never, out as never);
    try {
      await cmd.run([], { url: 'https://shop/hook' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.setWebhook).not.toHaveBeenCalled();
  });

  it('registers the webhook when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new SetWebhookCommand(api as never, out as never);
    await cmd.run([], { url: 'https://shop/hook', confirm: true });
    expect(api.setWebhook).toHaveBeenCalledWith('https://shop/hook');
    expect(out.print).toHaveBeenCalledWith({ status: 'ok' }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('requires method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('uppercases the method and parses --props before delegating', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/personal/client-info'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/personal/client-info', { a: 1 });
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: undefined });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(
      cmd.run(['GET', '/personal/client-info'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });
});
