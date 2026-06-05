import { CliError, ConfigError } from '@ua-cli/core';
import { RequestCommand } from './request.command';
import { StatusCommand } from './status.command';
import { RefundCommand } from './refund.command';
import { SignCommand } from './sign.command';
import { CheckoutCommand } from './checkout.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    request: jest.fn().mockResolvedValue({ status: 'success' }),
    status: jest.fn().mockResolvedValue({ status: 'success', order_id: 'O1' }),
    refund: jest.fn().mockResolvedValue({ status: 'reversed' }),
    sign: jest.fn().mockReturnValue({ data: 'D', signature: 'S' }),
    checkoutUrl: jest.fn().mockReturnValue({ data: 'D', signature: 'S', url: 'https://x/checkout' }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('RequestCommand', () => {
  it('parses --props JSON and forwards the action and params', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await cmd.run(['status'], { props: '{"order_id":"O1"}' });
    expect(api.request).toHaveBeenCalledWith('status', { order_id: 'O1' });
    expect(out.print).toHaveBeenCalledWith({ status: 'success' }, { raw: undefined });
  });

  it('defaults to empty params when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await cmd.run(['status'], {});
    expect(api.request).toHaveBeenCalledWith('status', {});
  });

  it('requires an <action> argument', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new RequestCommand(api as never, out as never);
    await expect(cmd.run(['status'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('StatusCommand', () => {
  it('requires --order-id', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.status).not.toHaveBeenCalled();
  });

  it('looks up status and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run([], { orderId: 'O1' });
    expect(api.status).toHaveBeenCalledWith('O1');
    expect(out.print).toHaveBeenCalledWith({ status: 'success', order_id: 'O1' }, { raw: undefined });
  });
});

describe('RefundCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    try {
      await cmd.run([], { orderId: 'O1', amount: 100 });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.refund).not.toHaveBeenCalled();
  });

  it('requires --order-id', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    await expect(cmd.run([], { amount: 100, confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('requires a numeric --amount', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    await expect(cmd.run([], { orderId: 'O1', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    await expect(
      cmd.run([], { orderId: 'O1', amount: Number.NaN, confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('refunds when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    await cmd.run([], { orderId: 'O1', amount: 150, confirm: true });
    expect(api.refund).toHaveBeenCalledWith('O1', 150);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('SignCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new SignCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.sign).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SignCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('signs the params and prints the pair', async () => {
    const { api, out } = mocks();
    const cmd = new SignCommand(api as never, out as never);
    await cmd.run([], { props: '{"action":"pay"}' });
    expect(api.sign).toHaveBeenCalledWith({ action: 'pay' });
    expect(out.print).toHaveBeenCalledWith({ data: 'D', signature: 'S' }, { raw: undefined });
  });
});

describe('CheckoutCommand', () => {
  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new CheckoutCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.checkoutUrl).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CheckoutCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('builds the checkout url and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new CheckoutCommand(api as never, out as never);
    await cmd.run([], { props: '{"amount":1,"currency":"UAH","order_id":"O1"}' });
    expect(api.checkoutUrl).toHaveBeenCalledWith({ amount: 1, currency: 'UAH', order_id: 'O1' });
    expect(out.print).toHaveBeenCalledWith(
      { data: 'D', signature: 'S', url: 'https://x/checkout' },
      { raw: undefined },
    );
  });
});
