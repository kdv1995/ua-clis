import { ConfigError } from '@ua-cli/core';
import { VatCommand } from './vat.command';
import { NonProfitCommand } from './non-profit.command';
import { ExciseCommand } from './excise.command';
import { SingleTaxCommand } from './single-tax.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    vat: jest.fn().mockResolvedValue({ data: [{ edrpou: '1' }] }),
    nonProfit: jest.fn().mockResolvedValue({ data: [] }),
    excise: jest.fn().mockResolvedValue({ data: [] }),
    singleTaxExport: jest.fn().mockResolvedValue({ data: [] }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('VatCommand', () => {
  it('parses --props and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new VatCommand(api as never, out as never);
    await cmd.run([], { props: '{"edrpou":"12345678"}' });
    expect(api.vat).toHaveBeenCalledWith({ edrpou: '12345678' });
    expect(out.print).toHaveBeenCalledWith({ data: [{ edrpou: '1' }] }, { raw: undefined });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new VatCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.vat).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new VatCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.vat).not.toHaveBeenCalled();
  });
});

describe('NonProfitCommand', () => {
  it('forwards parsed props to nonProfit', async () => {
    const { api, out } = mocks();
    const cmd = new NonProfitCommand(api as never, out as never);
    await cmd.run([], { props: '{"edrpou":"99"}', raw: true });
    expect(api.nonProfit).toHaveBeenCalledWith({ edrpou: '99' });
    expect(out.print).toHaveBeenCalledWith({ data: [] }, { raw: true });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new NonProfitCommand(api as never, out as never);
    await expect(cmd.run([], { props: '[bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('ExciseCommand', () => {
  it('forwards parsed props to excise', async () => {
    const { api, out } = mocks();
    const cmd = new ExciseCommand(api as never, out as never);
    await cmd.run([], { props: '{"q":"x"}' });
    expect(api.excise).toHaveBeenCalledWith({ q: 'x' });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ExciseCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.excise).not.toHaveBeenCalled();
  });
});

describe('SingleTaxCommand', () => {
  it('calls the export with no props by default', async () => {
    const { api, out } = mocks();
    const cmd = new SingleTaxCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.singleTaxExport).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalled();
  });

  it('forwards parsed --props as query params', async () => {
    const { api, out } = mocks();
    const cmd = new SingleTaxCommand(api as never, out as never);
    await cmd.run([], { props: '{"year":2026}' });
    expect(api.singleTaxExport).toHaveBeenCalledWith({ year: 2026 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SingleTaxCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', '/ws/api/public/registers/ev'], { props: '{"edrpou":"7"}' });
    expect(api.call).toHaveBeenCalledWith('POST', '/ws/api/public/registers/ev', { edrpou: '7' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/ws/api/public/registers/export/reestr_edpod'], {});
    expect(api.call).toHaveBeenCalledWith(
      'GET',
      '/ws/api/public/registers/export/reestr_edpod',
      {},
    );
  });

  it('throws ConfigError when method or path is missing', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['POST'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(
      cmd.run(['POST', '/x'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});
