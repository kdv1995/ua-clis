import { ConfigError } from '@ua-cli/core';
import { TendersCommand } from './tenders.command';
import { TenderCommand } from './tender.command';
import { ContractsCommand } from './contracts.command';
import { ContractCommand } from './contract.command';
import { PlansCommand } from './plans.command';
import { PlanCommand } from './plan.command';
import { AgreementCommand } from './agreement.command';
import { FrameworkCommand } from './framework.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getTenders: jest.fn().mockResolvedValue({ data: [{ id: 't' }], next_page: { offset: 'n' } }),
    getTender: jest.fn().mockResolvedValue({ data: { id: 't' } }),
    getContracts: jest.fn().mockResolvedValue({ data: [{ id: 'c' }] }),
    getContract: jest.fn().mockResolvedValue({ data: { id: 'c' } }),
    getPlans: jest.fn().mockResolvedValue({ data: [{ id: 'p' }] }),
    getPlan: jest.fn().mockResolvedValue({ data: { id: 'p' } }),
    getAgreement: jest.fn().mockResolvedValue({ data: { id: 'a' } }),
    getFramework: jest.fn().mockResolvedValue({ data: { id: 'f' } }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('TendersCommand', () => {
  it('lists tenders with paging options and prints the whole page', async () => {
    const { api, out } = mocks();
    const cmd = new TendersCommand(api as never, out as never);
    await cmd.run([], { offset: 'abc', limit: 10 });
    expect(api.getTenders).toHaveBeenCalledWith({ offset: 'abc', limit: 10 });
    expect(out.print).toHaveBeenCalledWith(
      { data: [{ id: 't' }], next_page: { offset: 'n' } },
      { raw: undefined },
    );
  });

  it('passes raw through to the output service', async () => {
    const { api, out } = mocks();
    const cmd = new TendersCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.getTenders).toHaveBeenCalledWith({ offset: undefined, limit: undefined });
    expect(out.print).toHaveBeenCalledWith(expect.anything(), { raw: true });
  });
});

describe('TenderCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new TenderCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getTender).not.toHaveBeenCalled();
  });

  it('fetches by id and prints only the data object', async () => {
    const { api, out } = mocks();
    const cmd = new TenderCommand(api as never, out as never);
    await cmd.run(['t-1'], {});
    expect(api.getTender).toHaveBeenCalledWith('t-1');
    expect(out.print).toHaveBeenCalledWith({ id: 't' }, { raw: undefined });
  });
});

describe('ContractsCommand', () => {
  it('lists contracts with offset', async () => {
    const { api, out } = mocks();
    const cmd = new ContractsCommand(api as never, out as never);
    await cmd.run([], { offset: 'c-cursor' });
    expect(api.getContracts).toHaveBeenCalledWith({ offset: 'c-cursor' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('ContractCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new ContractCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getContract).not.toHaveBeenCalled();
  });

  it('fetches by id and prints the data object', async () => {
    const { api, out } = mocks();
    const cmd = new ContractCommand(api as never, out as never);
    await cmd.run(['c-9'], {});
    expect(api.getContract).toHaveBeenCalledWith('c-9');
    expect(out.print).toHaveBeenCalledWith({ id: 'c' }, { raw: undefined });
  });
});

describe('PlansCommand', () => {
  it('lists plans with offset', async () => {
    const { api, out } = mocks();
    const cmd = new PlansCommand(api as never, out as never);
    await cmd.run([], { offset: 'p-cursor' });
    expect(api.getPlans).toHaveBeenCalledWith({ offset: 'p-cursor' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('PlanCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new PlanCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getPlan).not.toHaveBeenCalled();
  });

  it('fetches by id', async () => {
    const { api, out } = mocks();
    const cmd = new PlanCommand(api as never, out as never);
    await cmd.run(['p-2'], {});
    expect(api.getPlan).toHaveBeenCalledWith('p-2');
    expect(out.print).toHaveBeenCalledWith({ id: 'p' }, { raw: undefined });
  });
});

describe('AgreementCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new AgreementCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getAgreement).not.toHaveBeenCalled();
  });

  it('fetches by id', async () => {
    const { api, out } = mocks();
    const cmd = new AgreementCommand(api as never, out as never);
    await cmd.run(['a-3'], {});
    expect(api.getAgreement).toHaveBeenCalledWith('a-3');
    expect(out.print).toHaveBeenCalledWith({ id: 'a' }, { raw: undefined });
  });
});

describe('FrameworkCommand', () => {
  it('requires an id argument', async () => {
    const { api, out } = mocks();
    const cmd = new FrameworkCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getFramework).not.toHaveBeenCalled();
  });

  it('fetches by id', async () => {
    const { api, out } = mocks();
    const cmd = new FrameworkCommand(api as never, out as never);
    await cmd.run(['f-4'], {});
    expect(api.getFramework).toHaveBeenCalledWith('f-4');
    expect(out.print).toHaveBeenCalledWith({ id: 'f' }, { raw: undefined });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path/query', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/tenders'], { props: '{"offset":"x"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/tenders', { offset: 'x' });
  });

  it('defaults to an empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'frameworks/f-1'], {});
    expect(api.call).toHaveBeenCalledWith('GET', 'frameworks/f-1', {});
  });

  it('requires both method and path arguments', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/tenders'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
