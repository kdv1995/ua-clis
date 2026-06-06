import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UnitalkService } from '../unitalk.service';

interface TtsOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Synthesizes speech from text (POST /audio/tts). This does not place a call,
 * so it is NOT gated behind --confirm. The body (`text`, optional `ssml`, voice
 * options, ...) is supplied as raw JSON via --props.
 */
@Command({
  name: 'tts',
  description: 'Synthesize speech from text (POST /audio/tts).',
})
export class TtsCommand extends CommandRunner {
  constructor(
    private readonly api: UnitalkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: TtsOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the TTS body (e.g. {"text":"..."}) is required.');
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    const res = await this.api.tts(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the TTS body ({ text, ssml?, ... })' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
