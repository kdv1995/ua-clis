import { Module } from '@nestjs/common';
import { CoreModule, HttpClient } from '@ua-cli/core';
import { DimRiaService } from './dim-ria.service';
import { DIMRIA_BASE_URL } from './constants';
import { commands } from './commands';

@Module({
  imports: [CoreModule],
  providers: [
    {
      provide: HttpClient,
      useFactory: () => new HttpClient({ baseUrl: DIMRIA_BASE_URL }),
    },
    DimRiaService,
    ...commands,
  ],
})
export class AppModule {}
