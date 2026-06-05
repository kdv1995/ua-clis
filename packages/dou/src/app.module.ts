import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { DouService } from './dou.service';
import { DOU_BASE_URL, DOU_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: DOU_BASE_URL,
          defaultHeaders: {
            'User-Agent': DOU_USER_AGENT,
            Accept: 'application/rss+xml, application/xml, text/xml',
          },
        }),
    },
    DouService,
    ...commands,
  ],
})
export class AppModule {}
