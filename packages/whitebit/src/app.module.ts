import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { WhiteBitService } from './whitebit.service';
import { WHITEBIT_BASE_URL, WHITEBIT_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(WHITEBIT_BASE_URL_ENV) ?? WHITEBIT_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/kdv1995/ua-clis)',
            Accept: 'application/json',
          },
        }),
    },
    WhiteBitService,
    ...commands,
  ],
})
export class AppModule {}
