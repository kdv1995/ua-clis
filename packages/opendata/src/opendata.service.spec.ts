import { OpenDataService } from './opendata.service';

describe('OpenDataService', () => {
  let http: { get: jest.Mock };
  let service: OpenDataService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue({ success: true, result: [] }) };
    service = new OpenDataService(http as never);
  });

  it('packageList() hits /api/3/action/package_list with no query', async () => {
    await service.packageList();
    expect(http.get).toHaveBeenCalledWith('/api/3/action/package_list', {});
  });

  it('packageShow() hits /api/3/action/package_show with the id query', async () => {
    await service.packageShow('my-dataset');
    expect(http.get).toHaveBeenCalledWith('/api/3/action/package_show', { id: 'my-dataset' });
  });

  it('resourceShow() hits /api/3/action/resource_show with the id query', async () => {
    await service.resourceShow('res-1');
    expect(http.get).toHaveBeenCalledWith('/api/3/action/resource_show', { id: 'res-1' });
  });

  it('packageSearch() hits /api/3/action/package_search with q and rows', async () => {
    await service.packageSearch('budget', 5);
    expect(http.get).toHaveBeenCalledWith('/api/3/action/package_search', {
      q: 'budget',
      rows: 5,
    });
  });

  it('packageSearch() defaults rows to 20', async () => {
    await service.packageSearch('budget');
    expect(http.get).toHaveBeenCalledWith('/api/3/action/package_search', {
      q: 'budget',
      rows: 20,
    });
  });

  it('datastoreSearch() hits /api/3/action/datastore_search merging resource_id and props', async () => {
    await service.datastoreSearch('res-1', { limit: 5 });
    expect(http.get).toHaveBeenCalledWith('/api/3/action/datastore_search', {
      resource_id: 'res-1',
      limit: 5,
    });
  });

  it('action() builds the path from the action name and forwards props', async () => {
    await service.action('organization_list', { all_fields: true });
    expect(http.get).toHaveBeenCalledWith('/api/3/action/organization_list', {
      all_fields: true,
    });
  });

  it('action() defaults to empty props', async () => {
    await service.action('status_show');
    expect(http.get).toHaveBeenCalledWith('/api/3/action/status_show', {});
  });
});
