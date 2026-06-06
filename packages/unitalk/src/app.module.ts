import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { UnitalkService } from './unitalk.service';
import { UNITALK_BASE_URL_DEFAULT, UNITALK_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(UNITALK_BASE_URL_ENV) ?? UNITALK_BASE_URL_DEFAULT,
          defaultHeaders: {
            'User-Agent': 'ua-unitalk/0.1.0 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    UnitalkService,
    ...commands,
  ],
})
export class AppModule {}
