import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { NbuService } from './nbu.service';
import { NBU_BASE_URL, NBU_BASE_URL_ENV, NBU_USER_AGENT } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(NBU_BASE_URL_ENV) ?? NBU_BASE_URL,
          defaultHeaders: {
            'User-Agent': NBU_USER_AGENT,
            Accept: 'application/json',
          },
        }),
    },
    NbuService,
    ...commands,
  ],
})
export class AppModule {}
