import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { RingostatService } from './ringostat.service';
import { RINGOSTAT_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: RINGOSTAT_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/kdv1995/ua-clis)',
            Accept: 'application/json',
          },
        }),
    },
    RingostatService,
    ...commands,
  ],
})
export class AppModule {}
