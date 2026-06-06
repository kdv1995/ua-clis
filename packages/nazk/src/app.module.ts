import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { NazkService } from './nazk.service';
import { NAZK_BASE_URL, NAZK_BASE_URL_ENV, NAZK_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(NAZK_BASE_URL_ENV) ?? NAZK_BASE_URL,
          defaultHeaders: {
            'User-Agent': NAZK_USER_AGENT,
            Accept: 'application/json',
          },
        }),
    },
    NazkService,
    ...commands,
  ],
})
export class AppModule {}
