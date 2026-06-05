import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { MonobankService } from './monobank.service';
import { MONOBANK_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: MONOBANK_BASE_URL }),
    },
    MonobankService,
    ...commands,
  ],
})
export class AppModule {}
