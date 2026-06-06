import { Module } from '@nestjs/common';
import { CoreModule, HttpClient, getEnv } from '@ua-cli/core';
import { CheckboxService } from './checkbox.service';
import { CHECKBOX_BASE_URL, CHECKBOX_BASE_URL_ENV } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () =>
        new HttpClient({
          baseUrl: getEnv(CHECKBOX_BASE_URL_ENV) ?? CHECKBOX_BASE_URL,
          defaultHeaders: {
            'User-Agent': 'ua-cli/0.1 (+https://github.com/ua-cli)',
            Accept: 'application/json',
          },
        }),
    },
    CheckboxService,
    ...commands,
  ],
})
export class AppModule {}
