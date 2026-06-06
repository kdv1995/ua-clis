import { ConfigError } from '@ua-cli/core';
import { ContractsCommand } from './contracts.command';
import { TransactionsCommand } from './transactions.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    contracts: jest.fn().mockResolvedValue({ documents: [] }),
    transactions: jest.fn().mockResolvedValue({ documents: [] }),
    call: jest.fn().mockResolvedValue({ documents: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('ContractsCommand', () => {
  it('parses --props JSON and forwards it to contracts()', async () => {
    const { api, out } = mocks();
    const cmd = new ContractsCommand(api as never, out as never);
    await cmd.run([], { props: '{"edrpou":"12345678"}' });
    expect(api.contracts).toHaveBeenCalledWith({ edrpou: '12345678' });
    expect(out.print).toHaveBeenCalledWith({ documents: [] }, { raw: undefined });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new ContractsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.contracts).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ContractsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.contracts).not.toHaveBeenCalled();
  });
});

describe('TransactionsCommand', () => {
  it('parses --props JSON and forwards it to transactions()', async () => {
    const { api, out } = mocks();
    const cmd = new TransactionsCommand(api as never, out as never);
    await cmd.run([], { props: '{"dateFrom":"2024-01-01"}' });
    expect(api.transactions).toHaveBeenCalledWith({ dateFrom: '2024-01-01' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new TransactionsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.transactions).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new TransactionsCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'not json' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.transactions).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/api/v2/disposers'], { props: '{"page":2}' });
    expect(api.call).toHaveBeenCalledWith('/api/v2/disposers', { page: 2 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/api/v2/transactions'], {});
    expect(api.call).toHaveBeenCalledWith('/api/v2/transactions', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['/api/v2/transactions'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
