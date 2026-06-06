import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { ZakazService } from './zakaz.service';
import { ZAKAZ_BASE_URL, ZAKAZ_BASE_URL_ENV, ZAKAZ_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(ZAKAZ_BASE_URL_ENV) ?? ZAKAZ_BASE_URL,
          defaultHeaders: {
            'User-Agent': ZAKAZ_USER_AGENT,
            Accept: 'application/json',
            // Some endpoints require a language; the API serves Ukrainian content.
            'Accept-Language': 'uk',
          },
        }),
    },
    ZakazService,
    ...commands,
  ],
})
export class AppModule {}
