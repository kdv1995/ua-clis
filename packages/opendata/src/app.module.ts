import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { OpenDataService } from './opendata.service';
import { OPENDATA_BASE_URL, OPENDATA_BASE_URL_ENV, OPENDATA_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(OPENDATA_BASE_URL_ENV) ?? OPENDATA_BASE_URL,
          defaultHeaders: {
            'User-Agent': OPENDATA_USER_AGENT,
            Accept: 'application/json',
          },
        }),
    },
    OpenDataService,
    ...commands,
  ],
})
export class AppModule {}
