import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { ProzorroService } from './prozorro.service';
import { PROZORRO_DEFAULT_BASE_URL, PROZORRO_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(PROZORRO_BASE_URL_ENV) ?? PROZORRO_DEFAULT_BASE_URL,
        }),
    },
    ProzorroService,
    ...commands,
  ],
})
export class AppModule {}
