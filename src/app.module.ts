import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CeconnectModule } from './ceconnect/ceconnect.module';
import { TicketsModule } from './tickets/tickets.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CeconnectModule, TicketsModule],
})
export class AppModule {}
