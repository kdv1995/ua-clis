import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { DeliveryService } from './delivery.service';
import { DELIVERY_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: DELIVERY_BASE_URL,
          defaultHeaders: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }),
    },
    DeliveryService,
    ...commands,
  ],
})
export class AppModule {}
