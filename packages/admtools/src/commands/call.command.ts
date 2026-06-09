import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { AdmtoolsService, type Params } from '../admtools.service';
import type { Query } from '@ua-cli/core';

interface CallOptions {
  data?: string;
  query?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: perform any adm.tools action with arbitrary params.
 * The token is applied automatically. --data is the form body; --query is the
 * URL query string. Covers actions not exposed as a typed command (hosting,
 * mail, VPS, SSL, etc.). See https://epp.ua for the full action catalogue.
 */
@Command({
  name: 'call',
  description: "Call any action: call <action> --data '{\"k\":\"v\"}'",
  arguments: '<action>',
})
export class CallCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [action] = params;
    const data = options.data ? parseJson<Params>(options.data, '--data') : {};
    const query = options.query ? parseJson<Query>(options.query, '--query') : {};
    const res = await this.api.call(action, data, query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--data <json>', description: 'JSON object sent as the form body' })
  parseData(value: string): string {
    return value;
  }

  @Option({ flags: '--query <json>', description: 'JSON object sent as the URL query string' })
  parseQuery(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
