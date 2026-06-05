import { ConfigError } from '@ua-cli/core';
import { LobbyXService } from './lobbyx.service';

describe('LobbyXService', () => {
  let http: { get: jest.Mock };
  let service: LobbyXService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue([{ title: 'x' }]) };
    service = new LobbyXService(http as never);
  });

  it('maps arsenal to the arsenal.talantiv.in.ua feed path', async () => {
    await service.vacancies('arsenal');
    expect(http.get).toHaveBeenCalledWith('/wp-json/arsenal.talantiv.in.ua/get-vacancies');
  });

  it('maps rezerv to the rezerv-plus-miltech feed path', async () => {
    await service.vacancies('rezerv');
    expect(http.get).toHaveBeenCalledWith('/wp-json/rezerv-plus-miltech/get-vacancies');
  });

  it('maps diia to the diia.gov.ua education feed path', async () => {
    await service.vacancies('diia');
    expect(http.get).toHaveBeenCalledWith('/wp-json/diia.gov.ua/education/get-new-vacancies');
  });

  it('defaults to the arsenal source when none is given', async () => {
    await service.vacancies();
    expect(http.get).toHaveBeenCalledWith('/wp-json/arsenal.talantiv.in.ua/get-vacancies');
  });

  it('throws ConfigError for an unknown source and does not call http', async () => {
    expect(() => service.vacancies('nope')).toThrow(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call() prefixes /wp-json/ and forwards props as query', async () => {
    await service.call('arsenal.talantiv.in.ua/get-vacancies', { page: 2 });
    expect(http.get).toHaveBeenCalledWith(
      '/wp-json/arsenal.talantiv.in.ua/get-vacancies',
      { page: 2 },
    );
  });

  it('call() strips a leading slash from the given path', async () => {
    await service.call('/diia.gov.ua/education/get-new-vacancies');
    expect(http.get).toHaveBeenCalledWith(
      '/wp-json/diia.gov.ua/education/get-new-vacancies',
      {},
    );
  });
});
