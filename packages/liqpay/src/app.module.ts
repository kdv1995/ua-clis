import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { LiqPayService } from './liqpay.service';
import { LIQPAY_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: LIQPAY_BASE_URL }),
    },
    LiqPayService,
    ...commands,
  ],
})
export class AppModule {}
