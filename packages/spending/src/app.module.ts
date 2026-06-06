import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SpendingService } from './spending.service';
import {
  SPENDING_BASE_URL,
  SPENDING_BASE_URL_ENV,
  SPENDING_USER_AGENT,
} from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SPENDING_BASE_URL_ENV) ?? SPENDING_BASE_URL,
          defaultHeaders: {
            'User-Agent': SPENDING_USER_AGENT,
            Accept: 'application/json',
          },
        }),
    },
    SpendingService,
    ...commands,
  ],
})
export class AppModule {}
