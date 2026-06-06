import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { MonobankPersonalService } from './monobank-personal.service';
import { MONOBANK_PERSONAL_BASE_URL, MONOBANK_PERSONAL_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(MONOBANK_PERSONAL_BASE_URL_ENV) ?? MONOBANK_PERSONAL_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-mono-personal/0.1.0',
            Accept: 'application/json',
          },
        }),
    },
    MonobankPersonalService,
    ...commands,
  ],
})
export class AppModule {}
