import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SmsClubService } from './smsclub.service';
import { SMSCLUB_BASE_URL, SMSCLUB_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SMSCLUB_BASE_URL_ENV, SMSCLUB_BASE_URL) as string,
          defaultHeaders: { Accept: 'application/json' },
        }),
    },
    SmsClubService,
    ...commands,
  ],
})
export class AppModule {}
