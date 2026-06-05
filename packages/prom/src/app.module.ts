import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { PromService } from './prom.service';
import { PROM_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: PROM_BASE_URL }),
    },
    PromService,
    ...commands,
  ],
})
export class AppModule {}
