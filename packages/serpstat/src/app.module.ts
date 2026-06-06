import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SerpstatService } from './serpstat.service';
import { SERPSTAT_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv('SERPSTAT_BASE_URL') ?? SERPSTAT_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-serpstat/0.1.0 (+https://github.com)',
            Accept: 'application/json',
          },
        }),
    },
    SerpstatService,
    ...commands,
  ],
})
export class AppModule {}
