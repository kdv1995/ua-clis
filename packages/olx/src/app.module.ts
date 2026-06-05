import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { OlxService } from './olx.service';
import { OLX_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: OLX_BASE_URL }),
    },
    OlxService,
    ...commands,
  ],
})
export class AppModule {}
