import { CliError, ConfigError } from '@ua-cli/core';
import { SigninCommand } from './signin.command';
import { MeCommand } from './me.command';
import { ShiftsCommand } from './shifts.command';
import { ShiftOpenCommand } from './shift-open.command';
import { ReceiptSellCommand } from './receipt-sell.command';
import { ReceiptsCommand } from './receipts.command';
import { ReportsCommand } from './reports.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    signin: jest.fn().mockResolvedValue('tok-123'),
    me: jest.fn().mockResolvedValue({ id: 'cashier-1' }),
    shifts: jest.fn().mockResolvedValue({ results: [] }),
    openShift: jest.fn().mockResolvedValue({ id: 'shift-1', status: 'OPENED' }),
    sellReceipt: jest.fn().mockResolvedValue({ id: 'rcpt-1', status: 'DONE' }),
    receipts: jest.fn().mockResolvedValue({ results: [] }),
    reports: jest.fn().mockResolvedValue({ results: [] }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SigninCommand', () => {
  it('signs in and prints the access token', async () => {
    const { api, out } = mocks();
    const cmd = new SigninCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.signin).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ access_token: 'tok-123' }, { raw: undefined });
  });
});

describe('MeCommand', () => {
  it('fetches the cashier profile and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new MeCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.me).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ id: 'cashier-1' }, { raw: true });
  });
});

describe('ShiftsCommand', () => {
  it('lists shifts with no props by default', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.shifts).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalledWith({ results: [] }, { raw: undefined });
  });

  it('parses --props JSON into the filters object', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftsCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":5}' });
    expect(api.shifts).toHaveBeenCalledWith({ limit: 5 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.shifts).not.toHaveBeenCalled();
  });
});

describe('ReceiptsCommand', () => {
  it('lists receipts and prints them', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptsCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":1}' });
    expect(api.receipts).toHaveBeenCalledWith({ limit: 1 });
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('ReportsCommand', () => {
  it('lists reports and prints them', async () => {
    const { api, out } = mocks();
    const cmd = new ReportsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.reports).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ReportsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('ShiftOpenCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftOpenCommand(api as never, out as never);
    try {
      await cmd.run([], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.openShift).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON (before the confirm check)', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftOpenCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.openShift).not.toHaveBeenCalled();
  });

  it('opens the shift when confirmed (empty body by default)', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftOpenCommand(api as never, out as never);
    await cmd.run([], { confirm: true });
    expect(api.openShift).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalledWith({ id: 'shift-1', status: 'OPENED' }, { raw: undefined });
  });

  it('forwards --props as the open-shift body when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ShiftOpenCommand(api as never, out as never);
    await cmd.run([], { props: '{"id":"reg-1"}', confirm: true });
    expect(api.openShift).toHaveBeenCalledWith({ id: 'reg-1' });
  });
});

describe('ReceiptSellCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptSellCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"goods":[]}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.sellReceipt).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptSellCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.sellReceipt).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptSellCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });

  it('registers the receipt when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ReceiptSellCommand(api as never, out as never);
    await cmd.run([], { props: '{"goods":[{"good":{"code":"1","price":100},"quantity":1000}]}', confirm: true });
    expect(api.sellReceipt).toHaveBeenCalledWith({
      goods: [{ good: { code: '1', price: 100 }, quantity: 1000 }],
    });
    expect(out.print).toHaveBeenCalledWith({ id: 'rcpt-1', status: 'DONE' }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON as query for GET and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/api/v1/shifts'], { props: '{"limit":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/api/v1/shifts', { limit: 1 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', '/api/v1/receipts/sell'], {});
    expect(api.call).toHaveBeenCalledWith('POST', '/api/v1/receipts/sell', {});
  });

  it('throws ConfigError on an unsupported method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', 'x'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
