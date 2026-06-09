import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { AdmtoolsService } from './admtools.service';
import { ADMTOOLS_BASE_URL, ADMTOOLS_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(ADMTOOLS_BASE_URL_ENV, ADMTOOLS_BASE_URL) ?? ADMTOOLS_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-admtools',
            Accept: 'application/json',
          },
        }),
    },
    AdmtoolsService,
    ...commands,
  ],
})
export class AppModule {}
