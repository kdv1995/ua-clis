import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { RobotaService } from './robota.service';
import { ROBOTA_BASE_URL, ROBOTA_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(ROBOTA_BASE_URL_ENV, ROBOTA_BASE_URL) as string,
          defaultHeaders: {
            // Robota.ua sits behind Cloudflare, which rejects non-browser
            // clients; a realistic UA + Accept gets us through.
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
            Accept: 'application/json',
          },
        }),
    },
    RobotaService,
    ...commands,
  ],
})
export class AppModule {}
