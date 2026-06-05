import { CliError, ConfigError } from '@ua-cli/core';
import { StatusCommand } from './status.command';
import { TransactionsCommand } from './transactions.command';
import { RefundCommand } from './refund.command';
import { InvoiceCreateCommand } from './invoice-create.command';
import { InvoiceRemoveCommand } from './invoice-remove.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    checkStatus: jest.fn().mockResolvedValue({ reasonCode: 1100, transactionStatus: 'Approved' }),
    transactionList: jest.fn().mockResolvedValue({ reasonCode: 1100, transactionList: [] }),
    refund: jest.fn().mockResolvedValue({ reasonCode: 1100 }),
    createInvoice: jest.fn().mockResolvedValue({ reasonCode: 1100, invoiceUrl: 'u' }),
    removeInvoice: jest.fn().mockResolvedValue({ reasonCode: 1100 }),
    request: jest.fn().mockResolvedValue({ reasonCode: 1100 }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('StatusCommand', () => {
  it('checks status and prints the response', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await cmd.run(['ORDER-1'], {});
    expect(api.checkStatus).toHaveBeenCalledWith('ORDER-1');
    expect(out.print).toHaveBeenCalledWith({ reasonCode: 1100, transactionStatus: 'Approved' }, {
      raw: undefined,
    });
  });

  it('requires an orderReference argument', async () => {
    const { api, out } = mocks();
    const cmd = new StatusCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.checkStatus).not.toHaveBeenCalled();
  });
});

describe('TransactionsCommand', () => {
  it('requires --from and --to', async () => {
    const { api, out } = mocks();
    const cmd = new TransactionsCommand(api as never, out as never);
    await expect(cmd.run([], { from: 1000 })).rejects.toBeInstanceOf(ConfigError);
    expect(api.transactionList).not.toHaveBeenCalled();
  });

  it('lists transactions when both bounds are present', async () => {
    const { api, out } = mocks();
    const cmd = new TransactionsCommand(api as never, out as never);
    await cmd.run([], { from: 1000, to: 2000 });
    expect(api.transactionList).toHaveBeenCalledWith(1000, 2000);
    expect(out.print).toHaveBeenCalled();
  });
});

describe('RefundCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    try {
      await cmd.run([], { order: 'ORDER-1', amount: 100, currency: 'UAH' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.refund).not.toHaveBeenCalled();
  });

  it('requires --order, --amount and --currency', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    await expect(cmd.run([], { amount: 100, currency: 'UAH' })).rejects.toBeInstanceOf(ConfigError);
    await expect(cmd.run([], { order: 'ORDER-1', currency: 'UAH' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    await expect(cmd.run([], { order: 'ORDER-1', amount: 100 })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refunds when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new RefundCommand(api as never, out as never);
    await cmd.run([], {
      order: 'ORDER-1',
      amount: 100,
      currency: 'UAH',
      comment: 'dup',
      confirm: true,
    });
    expect(api.refund).toHaveBeenCalledWith('ORDER-1', 100, 'UAH', 'dup');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('InvoiceCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"orderReference":"O"}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createInvoice).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('creates the invoice when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"orderReference":"O","amount":10}', confirm: true });
    expect(api.createInvoice).toHaveBeenCalledWith({ orderReference: 'O', amount: 10 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('InvoiceRemoveCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceRemoveCommand(api as never, out as never);
    try {
      await cmd.run(['ORDER-1'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.removeInvoice).not.toHaveBeenCalled();
  });

  it('requires an orderReference argument', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceRemoveCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('removes the invoice when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new InvoiceRemoveCommand(api as never, out as never);
    await cmd.run(['ORDER-1'], { confirm: true });
    expect(api.removeInvoice).toHaveBeenCalledWith('ORDER-1');
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the transactionType', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['CHECK_STATUS'], { props: '{"orderReference":"O","merchantSignature":"s"}' });
    expect(api.request).toHaveBeenCalledWith('CHECK_STATUS', {
      orderReference: 'O',
      merchantSignature: 's',
    });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['SOME_TYPE'], {});
    expect(api.request).toHaveBeenCalledWith('SOME_TYPE', {});
  });

  it('requires a transactionType argument', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['SOME_TYPE'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
