import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

// ── Automation 360 ────────────────────────────────────────────────────────────

@Command({ name: 'a360-flows', description: 'List Automation 360 flows (GET /a360/autoresponders/list).' })
export class A360FlowsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.a360Flows(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'a360-flow',
  description: 'Get one Automation 360 flow (GET /a360/autoresponders/{id}).',
  arguments: '<id>',
})
export class A360FlowCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (flow id) is required.');
    this.out.print(await this.api.a360Flow(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

// ── Email Verifier ────────────────────────────────────────────────────────────

@Command({
  name: 'verifier-lists',
  description: 'List verified mailing lists (GET /verifier-service/check-list).',
})
export class VerifierListsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.verifierLists(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface VerifierEmailOptions extends RawOption {
  email?: string;
  confirm?: boolean;
}

@Command({
  name: 'verifier-email',
  description:
    'Verify a single email (POST /verifier-service/send-single-to-verify). Consumes credit — requires --confirm.',
})
export class VerifierEmailCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: VerifierEmailOptions): Promise<void> {
    if (!o.email) throw new ConfigError('--email <address> is required.');
    if (!o.confirm) {
      throw new CliError(
        `verifier-email will verify ${o.email} and consumes verification credit. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.verifyEmail(o.email), { raw: o.raw });
  }
  @Option({ flags: '-e, --email <address>', description: 'Email address to verify' })
  parseEmail(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm verifying the email (consumes credit)' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

// ── Pop-ups ─────────────────────────────────────────────────────────────────

@Command({
  name: 'popups-projects',
  description: 'List pop-up projects (GET /v2/pop-ups/public/api/widgets/list).',
})
export class PopupsProjectsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.popupProjects(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
