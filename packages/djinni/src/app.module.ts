import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { DjinniService } from './djinni.service';
import { DJINNI_BASE_URL, DJINNI_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv('DJINNI_BASE_URL') ?? DJINNI_BASE_URL,
          defaultHeaders: {
            'User-Agent': DJINNI_USER_AGENT,
            Accept: 'application/rss+xml, application/xml, text/xml',
          },
        }),
    },
    DjinniService,
    ...commands,
  ],
})
export class AppModule {}
