import { Global, Module } from '@nestjs/common';
import { ZproService } from './zpro.service';

@Global()
@Module({
  providers: [ZproService],
  exports: [ZproService],
})
export class ZproModule {}
