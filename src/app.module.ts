import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ZproModule } from './zpro/zpro.module';
import { TicketsModule } from './tickets/tickets.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ZproModule, TicketsModule],
})
export class AppModule {}
