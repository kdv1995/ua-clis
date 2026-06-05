import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { OpendatabotService } from './opendatabot.service';
import { OPENDATABOT_BASE_URL, OPENDATABOT_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(OPENDATABOT_BASE_URL_ENV, OPENDATABOT_BASE_URL) as string,
        }),
    },
    OpendatabotService,
    ...commands,
  ],
})
export class AppModule {}
