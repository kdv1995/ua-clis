import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { CareerjetService } from './careerjet.service';
import { CAREERJET_BASE_URL, CAREERJET_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(CAREERJET_BASE_URL_ENV, CAREERJET_BASE_URL) as string,
        }),
    },
    CareerjetService,
    ...commands,
  ],
})
export class AppModule {}
