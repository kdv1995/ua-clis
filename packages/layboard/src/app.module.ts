import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { LayboardService } from './layboard.service';
import { LAYBOARD_BASE_URL, LAYBOARD_BASE_URL_ENV, LAYBOARD_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(LAYBOARD_BASE_URL_ENV, LAYBOARD_BASE_URL) as string,
          defaultHeaders: {
            'User-Agent': LAYBOARD_USER_AGENT,
            Accept: 'application/rss+xml, application/xml, text/xml',
          },
        }),
    },
    LayboardService,
    ...commands,
  ],
})
export class AppModule {}
