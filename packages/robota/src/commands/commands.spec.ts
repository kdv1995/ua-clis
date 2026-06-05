import { ConfigError } from '@ua-cli/core';
import { CompaniesCommand } from './companies.command';
import { CompanyCommand } from './company.command';
import { CompanyVacanciesCommand } from './company-vacancies.command';
import { PublishedVacanciesCommand } from './published-vacancies.command';
import { VacancyCommand } from './vacancy.command';
import { VacancySearchCommand } from './vacancy-search.command';
import { VacancyCountCommand } from './vacancy-count.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    companies: jest.fn().mockResolvedValue([{ id: 1 }]),
    companiesFilter: jest.fn().mockResolvedValue([{ id: 1 }]),
    company: jest.fn().mockResolvedValue({ id: 1 }),
    companyVacancies: jest.fn().mockResolvedValue([{ id: 9 }]),
    publishedVacancies: jest.fn().mockResolvedValue([{ id: 9 }]),
    vacancy: jest.fn().mockResolvedValue({ id: 9 }),
    vacancySearch: jest.fn().mockResolvedValue({ total: 0, documents: [] }),
    vacancyCount: jest.fn().mockResolvedValue({ count: 0 }),
    call: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CompaniesCommand', () => {
  it('lists companies and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new CompaniesCommand(api as never, out as never);
    await cmd.run([], { raw: true });
    expect(api.companies).toHaveBeenCalledTimes(1);
    expect(out.print).toHaveBeenCalledWith([{ id: 1 }], { raw: true });
  });
});

describe('CompanyCommand', () => {
  it('fetches a company by id', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['42'], {});
    expect(api.company).toHaveBeenCalledWith('42');
    expect(out.print).toHaveBeenCalledWith({ id: 1 }, { raw: undefined });
  });
});

describe('CompanyVacanciesCommand', () => {
  it('fetches vacancies for a company id', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyVacanciesCommand(api as never, out as never);
    await cmd.run(['42'], {});
    expect(api.companyVacancies).toHaveBeenCalledWith('42');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('PublishedVacanciesCommand', () => {
  it('fetches published vacancies for a notebook id', async () => {
    const { api, out } = mocks();
    const cmd = new PublishedVacanciesCommand(api as never, out as never);
    await cmd.run(['nb7'], {});
    expect(api.publishedVacancies).toHaveBeenCalledWith('nb7');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('VacancyCommand', () => {
  it('fetches a vacancy by id', async () => {
    const { api, out } = mocks();
    const cmd = new VacancyCommand(api as never, out as never);
    await cmd.run(['900'], {});
    expect(api.vacancy).toHaveBeenCalledWith('900');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('VacancySearchCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new VacancySearchCommand(api as never, out as never);
    await cmd.run([], { props: '{"keywords":"node"}' });
    expect(api.vacancySearch).toHaveBeenCalledWith({ keywords: 'node' });
  });

  it('defaults to an empty query when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new VacancySearchCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.vacancySearch).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new VacancySearchCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.vacancySearch).not.toHaveBeenCalled();
  });
});

describe('VacancyCountCommand', () => {
  it('parses --props JSON and forwards it as the query', async () => {
    const { api, out } = mocks();
    const cmd = new VacancyCountCommand(api as never, out as never);
    await cmd.run([], { props: '{"keywords":"qa"}' });
    expect(api.vacancyCount).toHaveBeenCalledWith({ keywords: 'qa' });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method + path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['get', 'vacancy/search'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('GET', 'vacancy/search', { a: 1 });
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'companies'], {});
    expect(api.call).toHaveBeenCalledWith('GET', 'companies', {});
  });

  it('throws ConfigError on an invalid method', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['FETCH', 'companies'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'companies'], { props: '{bad' })).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(api.call).not.toHaveBeenCalled();
  });
});
