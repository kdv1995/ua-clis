import { CliError, ConfigError } from '@ua-cli/core';
import { ContactUpdateCommand } from './contact-update.command';
import { EventCommand } from './event.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    updateContact: jest.fn().mockResolvedValue({ status: 'ok' }),
    sendEvent: jest.fn().mockResolvedValue({ status: 'ok' }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('ContactUpdateCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new ContactUpdateCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.updateContact).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ContactUpdateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.updateContact).not.toHaveBeenCalled();
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ContactUpdateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"email":"a@b.com"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.updateContact).not.toHaveBeenCalled();
  });

  it('updates the contact when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ContactUpdateCommand(api as never, out as never);
    await cmd.run([], { confirm: true, props: '{"email":"a@b.com"}' });
    expect(api.updateContact).toHaveBeenCalledWith({ email: 'a@b.com' });
    expect(out.print).toHaveBeenCalledWith({ status: 'ok' }, { raw: undefined });
  });
});

describe('EventCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new EventCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.sendEvent).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new EventCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.sendEvent).not.toHaveBeenCalled();
  });

  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new EventCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"eventTypeKey":"purchase"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.sendEvent).not.toHaveBeenCalled();
  });

  it('sends the event when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new EventCommand(api as never, out as never);
    await cmd.run([], { confirm: true, props: '{"eventTypeKey":"purchase"}' });
    expect(api.sendEvent).toHaveBeenCalledWith({ eventTypeKey: 'purchase' });
    expect(out.print).toHaveBeenCalledWith({ status: 'ok' }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('uppercases the method, parses --props JSON and forwards them', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['post', '/api/v3/event'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/api/v3/event', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/v1/contact'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/api/v1/contact', {});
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
