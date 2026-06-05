import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { ClarityService } from './clarity.service';
import { CLARITY_BASE_URL_DEFAULT, CLARITY_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(CLARITY_BASE_URL_ENV) ?? CLARITY_BASE_URL_DEFAULT,
        }),
    },
    ClarityService,
    ...commands,
  ],
})
export class AppModule {}
