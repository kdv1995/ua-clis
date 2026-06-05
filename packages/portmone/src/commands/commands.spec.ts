import { ConfigError } from '@ua-cli/core';
import { StatusCommand } from './status.command';
import { PaymentLinkCommand } from './payment-link.command';
import { RequestCommand } from './request.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    status: jest.fn().mockResolvedValue({ status: 'PAYED' }),
    request: jest.fn().mockResolvedValue({ result: 'ok' }),
    paymentLink: jest.fn().mockReturnValue({
      url: 'https://www.portmone.com.ua/gateway/',
      method: 'POST',
      fields: { payee_id: 'p', amount: '5' },
    }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('StatusCommand', () => {
  it('requires --order', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.status).not.toHaveBeenCalled();
  });

  it('looks up the order and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run([], { order: 'ORDER-42' });
    expect(api.status).toHaveBeenCalledWith('ORDER-42');
    expect(out.print).toHaveBeenCalledWith({ status: 'PAYED' }, { raw: undefined });
  });
});

describe('PaymentLinkCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentLinkCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.paymentLink).not.toHaveBeenCalled();
  });

  it('parses --props JSON, builds the link, and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentLinkCommand(api as never, out as never);
    await cmd.run([], { props: '{"amount":"5"}' });
    expect(api.paymentLink).toHaveBeenCalledWith({ amount: '5' });
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentLinkCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.paymentLink).not.toHaveBeenCalled();
  });
});

describe('RequestCommand', () => {
  it('parses --props JSON and forwards the payload', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await cmd.run([], { props: '{"method":"result"}' });
    expect(api.request).toHaveBeenCalledWith({ method: 'result' });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to an empty payload when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.request).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the payload (alias of request)', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run([], { props: '{"method":"result"}' });
    expect(api.request).toHaveBeenCalledWith({ method: 'result' });
  });

  it('defaults to an empty payload when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.request).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });
});
