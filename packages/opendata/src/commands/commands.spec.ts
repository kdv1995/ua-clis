import { ConfigError } from '@ua-cli/core';
import { PackagesCommand } from './packages.command';
import { PackageCommand } from './package.command';
import { ResourceCommand } from './resource.command';
import { SearchCommand } from './search.command';
import { DatastoreCommand } from './datastore.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const envelope = { success: true, result: [] };
  const api = {
    packageList: jest.fn().mockResolvedValue(envelope),
    packageShow: jest.fn().mockResolvedValue(envelope),
    resourceShow: jest.fn().mockResolvedValue(envelope),
    packageSearch: jest.fn().mockResolvedValue(envelope),
    datastoreSearch: jest.fn().mockResolvedValue(envelope),
    action: jest.fn().mockResolvedValue(envelope),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out, envelope };
}

describe('PackagesCommand', () => {
  it('calls packageList and prints the envelope', async () => {
    const { api, out, envelope } = mocks();
    const cmd = new PackagesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.packageList).toHaveBeenCalledWith();
    expect(out.print).toHaveBeenCalledWith(envelope, { raw: undefined });
  });
});

describe('PackageCommand', () => {
  it('forwards the dataset id', async () => {
    const { api, out } = mocks();
    const cmd = new PackageCommand(api as never, out as never);
    await cmd.run(['my-dataset'], {});
    expect(api.packageShow).toHaveBeenCalledWith('my-dataset');
  });
});

describe('ResourceCommand', () => {
  it('forwards the resource id', async () => {
    const { api, out } = mocks();
    const cmd = new ResourceCommand(api as never, out as never);
    await cmd.run(['res-1'], {});
    expect(api.resourceShow).toHaveBeenCalledWith('res-1');
  });
});

describe('SearchCommand', () => {
  it('passes query and rows', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { query: 'budget', rows: 5 });
    expect(api.packageSearch).toHaveBeenCalledWith('budget', 5);
  });

  it('defaults query to empty string and rows to 20', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.packageSearch).toHaveBeenCalledWith('', 20);
  });
});

describe('DatastoreCommand', () => {
  it('parses --props JSON and forwards resourceId and props', async () => {
    const { api, out } = mocks();
    const cmd = new DatastoreCommand(api as never, out as never);
    await cmd.run(['res-1'], { props: '{"limit":5}' });
    expect(api.datastoreSearch).toHaveBeenCalledWith('res-1', { limit: 5 });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new DatastoreCommand(api as never, out as never);
    await cmd.run(['res-1'], {});
    expect(api.datastoreSearch).toHaveBeenCalledWith('res-1', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new DatastoreCommand(api as never, out as never);
    await expect(cmd.run(['res-1'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the action name and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['package_show'], { props: '{"id":"x"}' });
    expect(api.action).toHaveBeenCalledWith('package_show', { id: 'x' });
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['package_list'], {});
    expect(api.action).toHaveBeenCalledWith('package_list', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['package_show'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
