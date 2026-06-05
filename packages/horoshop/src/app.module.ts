import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { HoroshopService } from './horoshop.service';
import { HOROSHOP_API_PREFIX, HOROSHOP_DOMAIN_ENV } from './constants';
import { commands } from './commands';

/**
 * The HttpClient baseUrl is the store domain + /api prefix. The domain is read
 * here with a harmless placeholder fallback so `--help`/discovery works without
 * any env configured; the service re-validates HOROSHOP_DOMAIN lazily via
 * requireEnv before every real call, so missing config fails loud (exit 2).
 */
@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => {
        const domain = (getEnv(HOROSHOP_DOMAIN_ENV) ?? 'https://store.invalid').replace(
          /\/+$/,
          '',
        );
        return new HttpClient({ baseUrl: `${domain}${HOROSHOP_API_PREFIX}` });
      },
    },
    HoroshopService,
    ...commands,
  ],
})
export class AppModule {}
