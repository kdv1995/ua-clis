import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

interface FilterOption extends RawOption {
  filter?: string;
}

/** Parse an optional --filter JSON object into a request body. */
function filterBody(filter?: string): Record<string, unknown> {
  return filter ? parseJson<Record<string, unknown>>(filter, '--filter') : {};
}

@Command({ name: 'crm-pipelines', description: 'List CRM pipelines (GET /crm/v1/pipelines).' })
export class CrmPipelinesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.crmPipelines(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'crm-users', description: 'List CRM team members (GET /crm/v1/users).' })
export class CrmUsersCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.crmUsers(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-deals',
  description: 'List CRM deals (POST /crm/v1/deals/get-list). Use --filter for paging/filters.',
})
export class CrmDealsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: FilterOption): Promise<void> {
    this.out.print(await this.api.crmDeals(filterBody(o.filter)), { raw: o.raw });
  }
  @Option({ flags: '--filter <json>', description: 'JSON body for filters/pagination' })
  parseFilter(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-deal',
  description: 'Get one CRM deal (GET /crm/v1/deals/{id}).',
  arguments: '<id>',
})
export class CrmDealCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (deal id) is required.');
    this.out.print(await this.api.crmDeal(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface CrmDealCreateOptions extends RawOption {
  pipeline?: string;
  step?: string;
  name?: string;
  price?: string;
  responsible?: string;
  confirm?: boolean;
}

@Command({
  name: 'crm-deal-create',
  description: 'Create a CRM deal (POST /crm/v1/deals). Requires --confirm.',
})
export class CrmDealCreateCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: CrmDealCreateOptions): Promise<void> {
    if (!o.pipeline || !o.step) {
      throw new ConfigError('--pipeline <id> and --step <id> are required.');
    }
    if (!o.confirm) {
      throw new CliError(
        'crm-deal-create will create a new deal. Re-run with --confirm to proceed.',
        3,
      );
    }
    const body: Record<string, unknown> = {
      pipelineId: Number(o.pipeline),
      stepId: Number(o.step),
    };
    if (o.name !== undefined) body.name = o.name;
    if (o.price !== undefined) body.price = Number(o.price);
    if (o.responsible !== undefined) body.responsibleId = Number(o.responsible);
    this.out.print(await this.api.createCrmDeal(body), { raw: o.raw });
  }
  @Option({ flags: '--pipeline <id>', description: 'Pipeline id' })
  parsePipeline(v: string): string {
    return v;
  }
  @Option({ flags: '--step <id>', description: 'Pipeline step id' })
  parseStep(v: string): string {
    return v;
  }
  @Option({ flags: '--name <name>', description: 'Deal name (optional)' })
  parseName(v: string): string {
    return v;
  }
  @Option({ flags: '--price <amount>', description: 'Deal price (optional)' })
  parsePrice(v: string): string {
    return v;
  }
  @Option({ flags: '--responsible <id>', description: 'Responsible user id (optional)' })
  parseResponsible(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm creating the deal' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-contacts',
  description:
    'List CRM contacts (POST /crm/v1/contacts/get-list). Use --filter for paging/filters.',
})
export class CrmContactsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: FilterOption): Promise<void> {
    this.out.print(await this.api.crmContacts(filterBody(o.filter)), { raw: o.raw });
  }
  @Option({ flags: '--filter <json>', description: 'JSON body for filters/pagination' })
  parseFilter(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-contact',
  description: 'Get one CRM contact (GET /crm/v1/contacts/{id}).',
  arguments: '<id>',
})
export class CrmContactCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (contact id) is required.');
    this.out.print(await this.api.crmContact(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface CrmContactCreateOptions extends RawOption {
  responsible?: string;
  firstName?: string;
  lastName?: string;
  confirm?: boolean;
}

@Command({
  name: 'crm-contact-create',
  description: 'Create a CRM contact (POST /crm/v1/contacts/create). Requires --confirm.',
})
export class CrmContactCreateCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: CrmContactCreateOptions): Promise<void> {
    if (!o.responsible) throw new ConfigError('--responsible <id> is required.');
    if (!o.confirm) {
      throw new CliError(
        'crm-contact-create will create a new contact. Re-run with --confirm to proceed.',
        3,
      );
    }
    const body: Record<string, unknown> = { responsibleId: Number(o.responsible) };
    if (o.firstName !== undefined) body.firstName = o.firstName;
    if (o.lastName !== undefined) body.lastName = o.lastName;
    this.out.print(await this.api.createCrmContact(body), { raw: o.raw });
  }
  @Option({ flags: '--responsible <id>', description: 'Responsible user id' })
  parseResponsible(v: string): string {
    return v;
  }
  @Option({ flags: '--first-name <name>', description: 'Contact first name (optional)' })
  parseFirstName(v: string): string {
    return v;
  }
  @Option({ flags: '--last-name <name>', description: 'Contact last name (optional)' })
  parseLastName(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm creating the contact' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-tasks',
  description: 'List CRM tasks (POST /crm/v1/tasks/list). Use --filter for paging/filters.',
})
export class CrmTasksCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: FilterOption): Promise<void> {
    this.out.print(await this.api.crmTasks(filterBody(o.filter)), { raw: o.raw });
  }
  @Option({ flags: '--filter <json>', description: 'JSON body for filters/pagination' })
  parseFilter(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'crm-products',
  description: 'List CRM products (POST /crm/v1/products/all). Use --filter for paging/filters.',
})
export class CrmProductsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: FilterOption): Promise<void> {
    this.out.print(await this.api.crmProducts(filterBody(o.filter)), { raw: o.raw });
  }
  @Option({ flags: '--filter <json>', description: 'JSON body for filters/pagination' })
  parseFilter(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
