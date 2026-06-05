import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { NovaPoshtaService } from './nova-poshta.service';
import { NOVA_POSHTA_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: NOVA_POSHTA_BASE_URL }),
    },
    NovaPoshtaService,
    ...commands,
  ],
})
export class AppModule {}
