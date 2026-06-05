import { CompaniesCommand } from './companies.command';
import { CompanyCommand } from './company.command';
import { CompanyVacanciesCommand } from './company-vacancies.command';
import { PublishedVacanciesCommand } from './published-vacancies.command';
import { VacancyCommand } from './vacancy.command';
import { VacancySearchCommand } from './vacancy-search.command';
import { VacancyCountCommand } from './vacancy-count.command';
import { CallCommand } from './call.command';

export const commands = [
  CompaniesCommand,
  CompanyCommand,
  CompanyVacanciesCommand,
  PublishedVacanciesCommand,
  VacancyCommand,
  VacancySearchCommand,
  VacancyCountCommand,
  CallCommand,
];
