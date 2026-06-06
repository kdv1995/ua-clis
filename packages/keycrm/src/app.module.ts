import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { KeyCrmService } from './keycrm.service';
import { KEYCRM_BASE_URL_DEFAULT, KEYCRM_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(KEYCRM_BASE_URL_ENV) ?? KEYCRM_BASE_URL_DEFAULT,
          defaultHeaders: {
            'User-Agent': 'ua-keycrm/0.1.0 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    KeyCrmService,
    ...commands,
  ],
})
export class AppModule {}
