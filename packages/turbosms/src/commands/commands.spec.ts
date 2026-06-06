import { CliError, ConfigError } from '@ua-cli/core';
import { SendCommand } from './send.command';
import { StatusCommand } from './status.command';
import { BalanceCommand } from './balance.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    send: jest.fn().mockResolvedValue({ response_status: 'OK' }),
    status: jest.fn().mockResolvedValue({ response_status: 'OK' }),
    balance: jest.fn().mockResolvedValue({ balance: 100 }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SendCommand', () => {
  const original = process.env;
  beforeEach(() => {
    process.env = { ...original };
  });
  afterAll(() => {
    process.env = original;
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    try {
      await cmd.run([], { phone: ['380501112233'], text: 'Hi', sender: 'S' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.send).not.toHaveBeenCalled();
  });

  it('requires at least one --phone', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(cmd.run([], { text: 'Hi', sender: 'S', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.send).not.toHaveBeenCalled();
  });

  it('requires --text', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(
      cmd.run([], { phone: ['380501112233'], sender: 'S', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('requires a sender (flag or TURBOSMS_SENDER) before confirming', async () => {
    delete process.env.TURBOSMS_SENDER;
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(
      cmd.run([], { phone: ['380501112233'], text: 'Hi', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.send).not.toHaveBeenCalled();
  });

  it('sends to all recipients when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await cmd.run([], {
      phone: ['380501112233', '380671234567'],
      text: 'Hi',
      sender: 'MyShop',
      confirm: true,
    });
    expect(api.send).toHaveBeenCalledWith({
      recipients: ['380501112233', '380671234567'],
      sender: 'MyShop',
      text: 'Hi',
    });
    expect(out.print).toHaveBeenCalledWith({ response_status: 'OK' }, { raw: undefined });
  });

  it('falls back to TURBOSMS_SENDER when --sender is omitted', async () => {
    process.env.TURBOSMS_SENDER = 'EnvSender';
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await cmd.run([], { phone: ['380501112233'], text: 'Hi', confirm: true });
    expect(api.send).toHaveBeenCalledWith({
      recipients: ['380501112233'],
      sender: 'EnvSender',
      text: 'Hi',
    });
  });

  it('accumulates repeated --phone values into an array', () => {
    const cmd = new SendCommand(mocks().api as never, mocks().out as never);
    const first = cmd.parsePhone('380501112233');
    const second = cmd.parsePhone('380671234567', first);
    expect(second).toEqual(['380501112233', '380671234567']);
  });
});

describe('StatusCommand', () => {
  it('requires at least one --id', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.status).not.toHaveBeenCalled();
  });

  it('queries the status of all message ids', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run([], { id: ['m1', 'm2'] });
    expect(api.status).toHaveBeenCalledWith(['m1', 'm2']);
    expect(out.print).toHaveBeenCalledWith({ response_status: 'OK' }, { raw: undefined });
  });
});

describe('BalanceCommand', () => {
  it('reads the account balance', async () => {
    const { api, out } = mocks();
    const cmd = new BalanceCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.balance).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ balance: 100 }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('uppercases the method, parses --props JSON and forwards them', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/user/balance'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/user/balance', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/user/balance'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/user/balance', {});
  });

  it('requires method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/x'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['POST', '/x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
