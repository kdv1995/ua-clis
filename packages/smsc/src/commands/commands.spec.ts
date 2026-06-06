import { CliError, ConfigError } from '@ua-cli/core';
import { SendCommand } from './send.command';
import { StatusCommand } from './status.command';
import { BalanceCommand } from './balance.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    send: jest.fn().mockResolvedValue({ id: 1, cnt: 1 }),
    status: jest.fn().mockResolvedValue({ status: 1 }),
    balance: jest.fn().mockResolvedValue({ balance: '10.50' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SendCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    try {
      await cmd.run([], { phone: '380501112233', text: 'hi' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.send).not.toHaveBeenCalled();
  });

  it('requires --phone', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(cmd.run([], { text: 'hi', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.send).not.toHaveBeenCalled();
  });

  it('requires --text', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(cmd.run([], { phone: '380', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.send).not.toHaveBeenCalled();
  });

  it('sends the message when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await cmd.run([], { phone: '380501112233', text: 'hi', confirm: true, raw: true });
    expect(api.send).toHaveBeenCalledWith({ phones: '380501112233', message: 'hi' });
    expect(out.print).toHaveBeenCalledWith({ id: 1, cnt: 1 }, { raw: true });
  });
});

describe('StatusCommand', () => {
  it('requires --id and --phone', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], { id: '1' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.status).not.toHaveBeenCalled();
  });

  it('fetches status when given id and phone', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run([], { id: '42', phone: '380501112233' });
    expect(api.status).toHaveBeenCalledWith({ id: '42', phone: '380501112233' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('BalanceCommand', () => {
  it('fetches the balance', async () => {
    const { api, out } = mocks();
    const cmd = new BalanceCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.balance).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('forwards an uppercased method, path, and parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/sys/status.php'], { props: '{"id":"9"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/sys/status.php', { id: '9' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/sys/balance.php'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/sys/balance.php', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/sys/balance.php'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/sys/balance.php'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
