import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { RozetkaService } from './rozetka.service';
import { ROZETKA_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: ROZETKA_BASE_URL }),
    },
    RozetkaService,
    ...commands,
  ],
})
export class AppModule {}
