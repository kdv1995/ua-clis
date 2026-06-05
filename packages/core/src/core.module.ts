import { Global, Module } from '@nestjs/common';
import { OutputService } from './output.service';

/**
 * Global module that exposes the shared OutputService to every command in a
 * platform CLI. Platform AppModules import this once.
 */
@Global()
@Module({
  providers: [OutputService],
  exports: [OutputService],
})
export class CoreModule {}
