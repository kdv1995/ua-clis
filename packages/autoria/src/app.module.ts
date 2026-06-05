import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { AutoRiaService } from './auto-ria.service';
import { AUTORIA_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: AUTORIA_BASE_URL }),
    },
    AutoRiaService,
    ...commands,
  ],
})
export class AppModule {}
