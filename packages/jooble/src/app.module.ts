import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { JoobleService } from './jooble.service';
import { JOOBLE_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: JOOBLE_BASE_URL }),
    },
    JoobleService,
    ...commands,
  ],
})
export class AppModule {}
