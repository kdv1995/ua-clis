import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { TabletkiService } from './tabletki.service';
import { TABLETKI_BASE_URL, TABLETKI_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(TABLETKI_BASE_URL_ENV, TABLETKI_BASE_URL) as string,
          defaultHeaders: {
            'User-Agent': 'ua-tabletki/0.1.0',
            Accept: 'application/json',
          },
        }),
    },
    TabletkiService,
    ...commands,
  ],
})
export class AppModule {}
