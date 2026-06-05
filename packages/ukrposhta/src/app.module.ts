import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { UkrposhtaService } from './ukrposhta.service';
import { UKRPOSHTA_BASE_URL_DEFAULT, UKRPOSHTA_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(UKRPOSHTA_BASE_URL_ENV) ?? UKRPOSHTA_BASE_URL_DEFAULT,
        }),
    },
    UkrposhtaService,
    ...commands,
  ],
})
export class AppModule {}
