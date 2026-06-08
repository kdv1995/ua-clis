import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

// ── Viber (marketing) ─────────────────────────────────────────────────────────

@Command({ name: 'viber-campaigns', description: 'List Viber campaigns (GET /viber/task).' })
export class ViberCampaignsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.viberCampaigns(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'viber-campaign',
  description: 'Get one Viber campaign (GET /viber/task/{id}).',
  arguments: '<id>',
})
export class ViberCampaignCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (campaign id) is required.');
    this.out.print(await this.api.viberCampaign(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'viber-senders', description: 'List Viber sender names (GET /viber/senders).' })
export class ViberSendersCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.viberSenders(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

// ── Web Push ──────────────────────────────────────────────────────────────────

@Command({ name: 'push-websites', description: 'List web-push websites (GET /push/websites).' })
export class PushWebsitesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.pushWebsites(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'push-campaigns', description: 'List web-push campaigns (GET /push/tasks).' })
export class PushCampaignsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.pushCampaigns(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'push-campaign',
  description: 'Get one web-push campaign (GET /push/tasks/{id}).',
  arguments: '<id>',
})
export class PushCampaignCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (campaign id) is required.');
    this.out.print(await this.api.pushCampaign(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
