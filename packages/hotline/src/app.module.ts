import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { HotlineService } from './hotline.service';
import { HOTLINE_BASE_URL, HOTLINE_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(HOTLINE_BASE_URL_ENV) ?? HOTLINE_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/kdv1995/ua-clis)',
            Accept: 'application/json',
          },
        }),
    },
    HotlineService,
    ...commands,
  ],
})
export class AppModule {}
