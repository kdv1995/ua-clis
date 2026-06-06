import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SmscService } from './smsc.service';
import { SMSC_BASE_URL, SMSC_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SMSC_BASE_URL_ENV) ?? SMSC_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-smsc-cli',
            Accept: 'application/json',
          },
        }),
    },
    SmscService,
    ...commands,
  ],
})
export class AppModule {}
