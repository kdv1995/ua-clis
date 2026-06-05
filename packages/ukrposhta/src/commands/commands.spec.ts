import { CliError, ConfigError } from '@ua-cli/core';
import { DocCommand } from './doc.command';
import { ApiDocsCommand } from './api-docs.command';
import { AddressGetCommand } from './address-get.command';
import { AddressCreateCommand } from './address-create.command';
import { ClientCreateCommand } from './client-create.command';
import { ShipmentCreateCommand } from './shipment-create.command';
import { ShipmentGetCommand } from './shipment-get.command';
import { ShipmentGroupCreateCommand } from './shipment-group-create.command';
import { ShipmentGroupCountCommand } from './shipment-group-count.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    getDoc: jest.fn().mockResolvedValue({ doc: 'text' }),
    getApiDocs: jest.fn().mockResolvedValue({ swagger: '2.0' }),
    getAddress: jest.fn().mockResolvedValue({ id: 'a1' }),
    createAddress: jest.fn().mockResolvedValue({ id: 'a1' }),
    createClient: jest.fn().mockResolvedValue({ uuid: 'c1' }),
    createShipment: jest.fn().mockResolvedValue({ uuid: 's1' }),
    getShipment: jest.fn().mockResolvedValue({ uuid: 's1' }),
    createShipmentGroup: jest.fn().mockResolvedValue({ uuid: 'g1' }),
    getShipmentGroupCount: jest.fn().mockResolvedValue({ count: 3 }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('DocCommand', () => {
  it('fetches the docs text and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new DocCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.getDoc).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ doc: 'text' }, { raw: undefined });
  });
});

describe('ApiDocsCommand', () => {
  it('fetches the swagger json and prints it', async () => {
    const { api, out } = mocks();
    const cmd = new ApiDocsCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.getApiDocs).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ swagger: '2.0' }, { raw: true });
  });
});

describe('AddressGetCommand', () => {
  it('requires an addressId argument', async () => {
    const { api, out } = mocks();
    const cmd = new AddressGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getAddress).not.toHaveBeenCalled();
  });

  it('gets the address when an id is provided', async () => {
    const { api, out } = mocks();
    const cmd = new AddressGetCommand(api as never, out as never);
    await cmd.run(['a1'], {});
    expect(api.getAddress).toHaveBeenCalledWith('a1');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('ShipmentGetCommand', () => {
  it('requires a shipmentUuid argument', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGetCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getShipment).not.toHaveBeenCalled();
  });

  it('gets the shipment when a uuid is provided', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGetCommand(api as never, out as never);
    await cmd.run(['s1'], {});
    expect(api.getShipment).toHaveBeenCalledWith('s1');
  });
});

describe('ShipmentGroupCountCommand', () => {
  it('requires a shipmentGroupUuid argument', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGroupCountCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.getShipmentGroupCount).not.toHaveBeenCalled();
  });

  it('counts the group when a uuid is provided', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGroupCountCommand(api as never, out as never);
    await cmd.run(['g1'], {});
    expect(api.getShipmentGroupCount).toHaveBeenCalledWith('g1');
  });
});

describe('AddressCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new AddressCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createAddress).not.toHaveBeenCalled();
  });

  it('requires --props', async () => {
    const { api, out } = mocks();
    const cmd = new AddressCreateCommand(api as never, out as never);
    await expect(cmd.run([], { confirm: true })).rejects.toBeInstanceOf(ConfigError);
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new AddressCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.createAddress).not.toHaveBeenCalled();
  });

  it('creates the address when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new AddressCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"city":"Kyiv"}', confirm: true });
    expect(api.createAddress).toHaveBeenCalledWith({ city: 'Kyiv' });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('ClientCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ClientCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createClient).not.toHaveBeenCalled();
  });

  it('creates the client when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ClientCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"name":"Acme"}', confirm: true });
    expect(api.createClient).toHaveBeenCalledWith({ name: 'Acme' });
  });
});

describe('ShipmentCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createShipment).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentCreateCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad', confirm: true })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });

  it('creates the shipment when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"weight":2}', confirm: true });
    expect(api.createShipment).toHaveBeenCalledWith({ weight: 2 });
  });
});

describe('ShipmentGroupCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGroupCreateCommand(api as never, out as never);
    try {
      await cmd.run([], { props: '{"x":1}' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createShipmentGroup).not.toHaveBeenCalled();
  });

  it('creates the shipment group when confirmed', async () => {
    const { api, out } = mocks();
    const cmd = new ShipmentGroupCreateCommand(api as never, out as never);
    await cmd.run([], { props: '{"name":"G1"}', confirm: true });
    expect(api.createShipmentGroup).toHaveBeenCalledWith({ name: 'G1' });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', 'addresses/x'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', 'addresses/x', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', 'shipments'], {});
    expect(api.call).toHaveBeenCalledWith('POST', 'shipments', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['PATCH', 'shipments'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'addresses/x'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
  });
});
