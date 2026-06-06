import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { RemOnlineService } from './remonline.service';
import { REMONLINE_BASE_URL_DEFAULT, REMONLINE_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(REMONLINE_BASE_URL_ENV) ?? REMONLINE_BASE_URL_DEFAULT,
          defaultHeaders: {
            'User-Agent': 'ua-remonline/0.1.0 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    RemOnlineService,
    ...commands,
  ],
})
export class AppModule {}
