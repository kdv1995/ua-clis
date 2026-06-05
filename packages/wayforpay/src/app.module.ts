import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { WayForPayService } from './way-for-pay.service';
import { WAYFORPAY_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: WAYFORPAY_BASE_URL,
          defaultHeaders: { 'Content-Type': 'application/json' },
        }),
    },
    WayForPayService,
    ...commands,
  ],
})
export class AppModule {}
