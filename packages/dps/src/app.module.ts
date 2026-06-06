import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { DpsService } from './dps.service';
import { DPS_BASE_URL, DPS_BASE_URL_ENV, DPS_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(DPS_BASE_URL_ENV) ?? DPS_BASE_URL,
          defaultHeaders: {
            'User-Agent': DPS_USER_AGENT,
            Accept: 'application/json',
          },
        }),
    },
    DpsService,
    ...commands,
  ],
})
export class AppModule {}
