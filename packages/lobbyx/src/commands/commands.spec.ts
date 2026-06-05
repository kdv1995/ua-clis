import { ConfigError } from '@ua-cli/core';
import { VacanciesCommand } from './vacancies.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    vacancies: jest.fn().mockResolvedValue([{ title: 'x' }]),
    call: jest.fn().mockResolvedValue([{ title: 'x' }]),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('VacanciesCommand', () => {
  it('defaults to the arsenal source when --source is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.vacancies).toHaveBeenCalledWith('arsenal');
    expect(out.print).toHaveBeenCalledWith([{ title: 'x' }], { raw: undefined });
  });

  it('passes through the requested source', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], { source: 'diia' });
    expect(api.vacancies).toHaveBeenCalledWith('diia');
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['arsenal.talantiv.in.ua/get-vacancies'], { props: '{"page":2}' });
    expect(api.call).toHaveBeenCalledWith('arsenal.talantiv.in.ua/get-vacancies', { page: 2 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['diia.gov.ua/education/get-new-vacancies'], {});
    expect(api.call).toHaveBeenCalledWith('diia.gov.ua/education/get-new-vacancies', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
