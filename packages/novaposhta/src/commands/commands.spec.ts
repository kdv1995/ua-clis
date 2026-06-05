import { CliError, ConfigError } from '@ua-cli/core';
import { TrackCommand } from './track.command';
import { PriceCommand } from './price.command';
import { WaybillCreateCommand } from './waybill-create.command';
import { WaybillDeleteCommand } from './waybill-delete.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    track: jest.fn().mockResolvedValue({ data: [{ Number: '1' }] }),
    getDocumentPrice: jest.fn().mockResolvedValue({ data: [{ Cost: 70 }] }),
    createWaybill: jest.fn().mockResolvedValue({ data: [{ Ref: 'r' }] }),
    deleteWaybills: jest.fn().mockResolvedValue({ data: [{ Ref: 'r' }] }),
    call: jest.fn().mockResolvedValue({ success: true, data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('TrackCommand', () => {
  it('tracks numbers and prints the data array', async () => {
    const { api, out } = mocks();
    const cmd = new TrackCommand(api as never, out as never);
    await cmd.run(['111', '222'], { phone: '380' });
    expect(api.track).toHaveBeenCalledWith(['111', '222'], '380');
    expect(out.print).toHaveBeenCalledWith([{ Number: '1' }], { raw: undefined });
  });
});

describe('PriceCommand', () => {
  it('requires sender/recipient cities', async () => {
    const { api, out } = mocks();
    const cmd = new PriceCommand(api as never, out as never);
    await expect(cmd.run([], { weight: 1, cost: 1 })).rejects.toBeInstanceOf(ConfigError);
  });

  it('requires weight and cost', async () => {
    const { api, out } = mocks();
    const cmd = new PriceCommand(api as never, out as never);
    await expect(
      cmd.run([], { citySender: 'a', cityRecipient: 'b' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('calls the API when all required options are present', async () => {
    const { api, out } = mocks();
    const cmd = new PriceCommand(api as never, out as never);
    await cmd.run([], { citySender: 'a', cityRecipient: 'b', weight: 2, cost: 500 });
    expect(api.getDocumentPrice).toHaveBeenCalledWith(
      expect.objectContaining({ citySender: 'a', cityRecipient: 'b', weight: 2, cost: 500 }),
    );
    expect(out.print).toHaveBeenCalled();
  });
});

describe('WaybillCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createWaybill).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('creates the waybill when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"x":1}', confirm: true });
    expect(api.createWaybill).toHaveBeenCalledWith({ x: 1 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('WaybillDeleteCommand', () => {
  it('refuses without --confirm', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillDeleteCommand(api as never, out as never);
    await expect(cmd.run(['ref1'], {})).rejects.toBeInstanceOf(CliError);
    expect(api.deleteWaybills).not.toHaveBeenCalled();
  });

  it('deletes when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new WaybillDeleteCommand(api as never, out as never);
    await cmd.run(['ref1', 'ref2'], { confirm: true });
    expect(api.deleteWaybills).toHaveBeenCalledWith(['ref1', 'ref2']);
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards model/method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['Common', 'getCargoTypes'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('Common', 'getCargoTypes', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['Common', 'getTimeIntervals'], {});
    expect(api.call).toHaveBeenCalledWith('Common', 'getTimeIntervals', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['M', 'm'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
