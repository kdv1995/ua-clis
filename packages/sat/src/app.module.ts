import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SatService } from './sat.service';
import { SAT_BASE_URL_DEFAULT, SAT_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SAT_BASE_URL_ENV, SAT_BASE_URL_DEFAULT) as string,
          defaultHeaders: {
            'User-Agent': 'ua-sat/0.1.0 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    SatService,
    ...commands,
  ],
})
export class AppModule {}
