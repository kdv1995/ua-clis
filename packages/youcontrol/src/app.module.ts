import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { YouControlService } from './youcontrol.service';
import { YOUCONTROL_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: YOUCONTROL_BASE_URL }),
    },
    YouControlService,
    ...commands,
  ],
})
export class AppModule {}
