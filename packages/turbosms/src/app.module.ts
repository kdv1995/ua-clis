import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { TurboSmsService } from './turbosms.service';
import { TURBOSMS_BASE_URL, TURBOSMS_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(TURBOSMS_BASE_URL_ENV) ?? TURBOSMS_BASE_URL,
          defaultHeaders: { Accept: 'application/json' },
        }),
    },
    TurboSmsService,
    ...commands,
  ],
})
export class AppModule {}
