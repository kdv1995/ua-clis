import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { LayboardService } from '../layboard.service';

interface FeedOptions {
  limit?: number;
  raw?: boolean;
}

/** Generic escape hatch: fetch and parse any Layboard RSS feed path. */
@Command({
  name: 'feed',
  description: 'Fetch and parse any Layboard feed path, e.g. /rss?type=vacancy',
  arguments: '<path>',
})
export class FeedCommand extends CommandRunner {
  constructor(
    private readonly api: LayboardService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: FeedOptions): Promise<void> {
    const feed = await this.api.feed(params[0]);
    const items = options.limit ? feed.items.slice(0, options.limit) : feed.items;
    this.out.print({ title: feed.title, count: items.length, items }, { raw: options.raw });
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max items to print' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
