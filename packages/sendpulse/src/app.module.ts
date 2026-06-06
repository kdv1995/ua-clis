import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SendpulseService } from './sendpulse.service';
import { SENDPULSE_BASE_URL, SENDPULSE_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SENDPULSE_BASE_URL_ENV, SENDPULSE_BASE_URL) ?? SENDPULSE_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-sendpulse',
            Accept: 'application/json',
          },
        }),
    },
    SendpulseService,
    ...commands,
  ],
})
export class AppModule {}
