import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { PortmoneService } from './portmone.service';
import { PORTMONE_BASE_URL, PORTMONE_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(PORTMONE_BASE_URL_ENV, PORTMONE_BASE_URL) as string,
          defaultHeaders: { 'Content-Type': 'application/json' },
        }),
    },
    PortmoneService,
    ...commands,
  ],
})
export class AppModule {}
