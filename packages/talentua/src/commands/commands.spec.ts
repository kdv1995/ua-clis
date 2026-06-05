import { ConfigError } from '@ua-cli/core';
import { VacanciesCommand } from './vacancies.command';
import { ResumesCommand } from './resumes.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    vacancies: jest.fn().mockResolvedValue({ data: [{ id: 1 }] }),
    resumes: jest.fn().mockResolvedValue({ data: [{ id: 2 }] }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('VacanciesCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], { props: '{"q":"dev"}' });
    expect(api.vacancies).toHaveBeenCalledWith({ q: 'dev' });
    expect(out.print).toHaveBeenCalledWith({ data: [{ id: 1 }] }, { raw: undefined });
  });

  it('defaults to empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.vacancies).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.vacancies).not.toHaveBeenCalled();
  });
});

describe('ResumesCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new ResumesCommand(api as never, out as never);
    await cmd.run([], { props: '{"page":2}' });
    expect(api.resumes).toHaveBeenCalledWith({ page: 2 });
    expect(out.print).toHaveBeenCalledWith({ data: [{ id: 2 }] }, { raw: undefined });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new ResumesCommand(api as never, out as never);
    await expect(cmd.run([], { props: 'nope' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.resumes).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('uppercases the method and forwards method/path/props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', '/vacancies'], { props: '{"q":"dev"}' });
    expect(api.call).toHaveBeenCalledWith('GET', '/vacancies', { q: 'dev' });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to empty props when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['POST', '/resumes'], {});
    expect(api.call).toHaveBeenCalledWith('POST', '/resumes', {});
  });

  it('throws ConfigError on an invalid HTTP method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['PATCH', '/vacancies'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', '/vacancies'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
