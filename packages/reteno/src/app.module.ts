import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { RetenoService } from './reteno.service';
import { RETENO_BASE_URL, RETENO_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(RETENO_BASE_URL_ENV) ?? RETENO_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/kdv1995/ua-clis)',
            Accept: 'application/json',
          },
        }),
    },
    RetenoService,
    ...commands,
  ],
})
export class AppModule {}
