import { Global, Module } from '@nestjs/common';
import { CeconnectService } from './ceconnect.service';

@Global()
@Module({
  providers: [CeconnectService],
  exports: [CeconnectService],
})
export class CeconnectModule {}
