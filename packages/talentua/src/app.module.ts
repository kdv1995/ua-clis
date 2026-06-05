import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { TalentUaService } from './talentua.service';
import { TALENTUA_BASE_URL_DEFAULT, TALENTUA_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(TALENTUA_BASE_URL_ENV) ?? TALENTUA_BASE_URL_DEFAULT,
        }),
    },
    TalentUaService,
    ...commands,
  ],
})
export class AppModule {}
