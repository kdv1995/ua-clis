import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { PrivatBankService } from './privatbank.service';
import { PRIVATBANK_BASE_URL, PRIVATBANK_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(PRIVATBANK_BASE_URL_ENV) ?? PRIVATBANK_BASE_URL,
          defaultHeaders: {
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            Accept: 'application/json',
          },
        }),
    },
    PrivatBankService,
    ...commands,
  ],
})
export class AppModule {}
