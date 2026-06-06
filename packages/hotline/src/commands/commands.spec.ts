import { CliError, ConfigError } from '@ua-cli/core';
import { BidsCommand } from './bids.command';
import { AdvicesCommand } from './advices.command';
import { BidSetCommand } from './bid-set.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    bids: jest.fn().mockResolvedValue([{ id: 1 }]),
    advices: jest.fn().mockResolvedValue([{ id: 2 }]),
    setBid: jest.fn().mockResolvedValue({ ok: true }),
    deleteBid: jest.fn().mockResolvedValue({ ok: true }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('BidsCommand', () => {
  it('defaults to an empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new BidsCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.bids).toHaveBeenCalledWith({});
    expect(out.print).toHaveBeenCalledWith([{ id: 1 }], { raw: undefined });
  });

  it('parses --props JSON into the query', async () => {
    const { api, out } = mocks();
    const cmd = new BidsCommand(api as never, out as never);
    await cmd.run([], { props: '{"page":1}', raw: true });
    expect(api.bids).toHaveBeenCalledWith({ page: 1 });
    expect(out.print).toHaveBeenCalledWith([{ id: 1 }], { raw: true });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new BidsCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.bids).not.toHaveBeenCalled();
  });
});

describe('AdvicesCommand', () => {
  it('lists advices with the parsed query', async () => {
    const { api, out } = mocks();
    const cmd = new AdvicesCommand(api as never, out as never);
    await cmd.run([], { props: '{"limit":5}' });
    expect(api.advices).toHaveBeenCalledWith({ limit: 5 });
    expect(out.print).toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new AdvicesCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'nope' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.advices).not.toHaveBeenCalled();
  });
});

describe('BidSetCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new BidSetCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"itemId":1,"bid":9}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.setBid).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new BidSetCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.setBid).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new BidSetCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(ConfigError);
    expect(api.setBid).not.toHaveBeenCalled();
  });

  it('sets the bid when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new BidSetCommand(api as never, out as never);
    await cmd.run([], { props: '{"itemId":1,"bid":9}', confirm: true });
    expect(api.setBid).toHaveBeenCalledWith({ itemId: 1, bid: 9 });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('forwards an uppercased method, path, and parsed props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/bids/'], { props: '{"page":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/bids/', { page: 1 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', '/offers/advices'], {});
    expect(api.call).toHaveBeenCalledWith('GET', '/offers/advices', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', '/bids/'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/bids/'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
