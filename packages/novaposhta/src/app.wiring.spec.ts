import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { NovaPoshtaService } from './nova-poshta.service';
import { TrackCommand } from './commands/track.command';

/**
 * Wiring test: boots the real Nest module so the whole DI graph resolves
 * (HttpClient factory -> service -> commands -> shared OutputService). Only the
 * network-facing service is mocked; the real OutputService still writes stdout.
 */
describe('CLI wiring', () => {
  let app: TestingModule;
  let writeSpy: jest.SpyInstance;
  const serviceMock = {
    track: jest
      .fn()
      .mockResolvedValue({ data: [{ Number: '59000000000000', Status: 'Delivered' }] }),
  };

  beforeEach(async () => {
    app = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(NovaPoshtaService)
      .useValue(serviceMock)
      .compile();
    writeSpy = jest.spyOn(process.stdout, 'write').mockReturnValue(true);
  });

  afterEach(async () => {
    writeSpy.mockRestore();
    jest.clearAllMocks();
    await app.close();
  });

  it('resolves every command provider from the module', () => {
    expect(app.get(TrackCommand)).toBeInstanceOf(TrackCommand);
  });

  it('runs a command end-to-end and writes JSON to stdout', async () => {
    const cmd = app.get(TrackCommand);
    await cmd.run(['59000000000000'], {});
    expect(serviceMock.track).toHaveBeenCalledWith(['59000000000000'], undefined);
    const written = writeSpy.mock.calls.map((c) => String(c[0])).join('');
    expect(written).toContain('Delivered');
  });
});
