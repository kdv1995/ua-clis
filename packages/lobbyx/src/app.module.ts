import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { LobbyXService } from './lobbyx.service';
import { LOBBYX_BASE_URL, LOBBYX_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(LOBBYX_BASE_URL_ENV) ?? LOBBYX_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/kdv1995/ua-clis)',
            Accept: 'application/json',
          },
        }),
    },
    LobbyXService,
    ...commands,
  ],
})
export class AppModule {}
