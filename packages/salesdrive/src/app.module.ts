import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { SalesDriveService } from './salesdrive.service';
import { SALESDRIVE_BASE_URL_ENV, SALESDRIVE_DEFAULT_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      // baseUrl is per-account and REQUIRED; default it here so `--help` works
      // without env. The user sets SALESDRIVE_BASE_URL to their account domain
      // (e.g. https://yourshop.salesdrive.me).
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(SALESDRIVE_BASE_URL_ENV) ?? SALESDRIVE_DEFAULT_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-salesdrive/0.1.0 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    SalesDriveService,
    ...commands,
  ],
})
export class AppModule {}
