import { CliError, ConfigError } from '@ua-cli/core';
import { SendCommand } from './send.command';
import { StatusCommand } from './status.command';
import { BalanceCommand } from './balance.command';
import { OriginatorsCommand } from './originators.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    send: jest.fn().mockResolvedValue({ success_request: { info: [] } }),
    status: jest.fn().mockResolvedValue({ success_request: { info: [] } }),
    balance: jest.fn().mockResolvedValue({ success_request: { money: '10.00' } }),
    originators: jest.fn().mockResolvedValue({ success_request: { info: ['BRAND'] } }),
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
      await cmd.run([], { phone: ['380501112233'], text: 'hi', from: 'BRAND' });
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
    await expect(cmd.run([], { text: 'hi', from: 'BRAND', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.send).not.toHaveBeenCalled();
  });

  it('requires --text', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(
      cmd.run([], { phone: ['380501112233'], from: 'BRAND', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('requires --from', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await expect(
      cmd.run([], { phone: ['380501112233'], text: 'hi', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('sends mapped fields when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    await cmd.run([], { phone: ['380501112233'], text: 'hi', from: 'BRAND', confirm: true });
    expect(api.send).toHaveBeenCalledWith({
      phones: ['380501112233'],
      message: 'hi',
      from: 'BRAND',
    });
    expect(out.print).toHaveBeenCalledWith({ success_request: { info: [] } }, { raw: undefined });
  });

  it('accumulates repeated --phone values into an array', () => {
    const { api, out } = mocks();
    const cmd = new SendCommand(api as never, out as never);
    const acc = cmd.parsePhone('380504445566', cmd.parsePhone('380501112233'));
    expect(acc).toEqual(['380501112233', '380504445566']);
  });
});

describe('StatusCommand', () => {
  it('requires --id', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.status).not.toHaveBeenCalled();
  });

  it('fetches status for the given ids', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run([], { id: ['111', '222'] });
    expect(api.status).toHaveBeenCalledWith(['111', '222']);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('BalanceCommand', () => {
  it('fetches the balance', async () => {
    const { api, out } = mocks();
    const cmd = new BalanceCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.balance).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ success_request: { money: '10.00' } }, { raw: undefined });
  });
});

describe('OriginatorsCommand', () => {
  it('lists approved sender names', async () => {
    const { api, out } = mocks();
    const cmd = new OriginatorsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.originators).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('rejects an unsupported HTTP method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/v1/sms/balance'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['POST', '/v1/sms/balance'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });

  it('parses --props and forwards method/path/props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', '/v1/sms/balance'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/v1/sms/balance', { a: 1 });
  });
});
