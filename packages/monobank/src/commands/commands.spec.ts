import { CliError, ConfigError } from '@ua-cli/core';
import { InvoiceCreateCommand } from './invoice-create.command';
import { InvoiceStatusCommand } from './invoice-status.command';
import { InvoiceCancelCommand } from './invoice-cancel.command';
import { InvoiceRemoveCommand } from './invoice-remove.command';
import { PaymentInfoCommand } from './payment-info.command';
import { DetailsCommand } from './details.command';
import { StatementCommand } from './statement.command';
import { WalletPaymentCommand } from './wallet-payment.command';
import { WalletListCommand } from './wallet-list.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    createInvoice: jest.fn().mockResolvedValue({ invoiceId: 'i', pageUrl: 'u' }),
    invoiceStatus: jest.fn().mockResolvedValue({ status: 'created' }),
    cancelInvoice: jest.fn().mockResolvedValue({ status: 'success' }),
    removeInvoice: jest.fn().mockResolvedValue({}),
    paymentInfo: jest.fn().mockResolvedValue({ maskedPan: '44**' }),
    details: jest.fn().mockResolvedValue({ merchantId: 'm' }),
    statement: jest.fn().mockResolvedValue({ list: [] }),
    walletPayment: jest.fn().mockResolvedValue({ status: 'success' }),
    walletList: jest.fn().mockResolvedValue({ wallet: [] }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('InvoiceCreateCommand', () => {
  it('requires --amount', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.createInvoice).not.toHaveBeenCalled();
  });

  it('creates an invoice with ccy default and merchantPaymInfo from flags (no --confirm needed)', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await cmd.run([], { amount: 4200, reference: 'ord-1', destination: 'Order #1' });
    expect(api.createInvoice).toHaveBeenCalledWith({
      amount: 4200,
      ccy: 980,
      merchantPaymInfo: { reference: 'ord-1', destination: 'Order #1' },
    });
    expect(out.print).toHaveBeenCalledWith({ invoiceId: 'i', pageUrl: 'u' }, { raw: undefined });
  });

  it('merges --props extra fields and honours an explicit --ccy', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await cmd.run([], { amount: 100, ccy: 840, props: '{"redirectUrl":"https://x"}' });
    expect(api.createInvoice).toHaveBeenCalledWith({
      amount: 100,
      ccy: 840,
      redirectUrl: 'https://x',
    });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await expect(cmd.run([], { amount: 1, props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('InvoiceStatusCommand', () => {
  it('requires an invoiceId argument', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceStatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('fetches the status and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceStatusCommand(api as never, out as never);
    await cmd.run(['inv-1'], {});
    expect(api.invoiceStatus).toHaveBeenCalledWith('inv-1');
    expect(out.print).toHaveBeenCalledWith({ status: 'created' }, { raw: undefined });
  });
});

describe('InvoiceCancelCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCancelCommand(api as never, out as never);
    try {
      await cmd.run(['inv-1'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.cancelInvoice).not.toHaveBeenCalled();
  });

  it('requires an invoiceId argument', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCancelCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refunds (with optional amount) when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCancelCommand(api as never, out as never);
    await cmd.run(['inv-1'], { confirm: true, amount: 500 });
    expect(api.cancelInvoice).toHaveBeenCalledWith('inv-1', 500);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('InvoiceRemoveCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceRemoveCommand(api as never, out as never);
    try {
      await cmd.run(['inv-1'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.removeInvoice).not.toHaveBeenCalled();
  });

  it('removes the invoice when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceRemoveCommand(api as never, out as never);
    await cmd.run(['inv-1'], { confirm: true });
    expect(api.removeInvoice).toHaveBeenCalledWith('inv-1');
  });
});

describe('PaymentInfoCommand', () => {
  it('fetches payment info for the invoice', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentInfoCommand(api as never, out as never);
    await cmd.run(['inv-9'], {});
    expect(api.paymentInfo).toHaveBeenCalledWith('inv-9');
    expect(out.print).toHaveBeenCalled();
  });

  it('requires an invoiceId argument', async () => {
    const { api, out } = mocks();
    const cmd = new PaymentInfoCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('DetailsCommand', () => {
  it('fetches merchant details', async () => {
    const { api, out } = mocks();
    const cmd = new DetailsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.details).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith({ merchantId: 'm' }, { raw: undefined });
  });
});

describe('StatementCommand', () => {
  it('requires --from', async () => {
    const { api, out } = mocks();
    const cmd = new StatementCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });

  it('forwards from and to to the API', async () => {
    const { api, out } = mocks();
    const cmd = new StatementCommand(api as never, out as never);
    await cmd.run([], { from: 1700000000, to: 1700100000 });
    expect(api.statement).toHaveBeenCalledWith(1700000000, 1700100000);
  });
});

describe('WalletPaymentCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new WalletPaymentCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"walletId":"w1","amount":10,"ccy":980}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.walletPayment).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new WalletPaymentCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new WalletPaymentCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true, props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('charges the wallet when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new WalletPaymentCommand(api as never, out as never);
    await cmd.run([], { confirm: true, props: '{"walletId":"w1","amount":10,"ccy":980}' });
    expect(api.walletPayment).toHaveBeenCalledWith({ walletId: 'w1', amount: 10, ccy: 980 });
  });
});

describe('WalletListCommand', () => {
  it('lists saved cards for a wallet', async () => {
    const { api, out } = mocks();
    const cmd = new WalletListCommand(api as never, out as never);
    await cmd.run(['w1'], {});
    expect(api.walletList).toHaveBeenCalledWith('w1');
  });

  it('requires a walletId argument', async () => {
    const { api, out } = mocks();
    const cmd = new WalletListCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CallCommand', () => {
  it('uppercases the method, parses --props JSON and forwards them', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/api/merchant/details'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/api/merchant/details', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/api/merchant/details'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/api/merchant/details', {});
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
