import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CeconnectModule } from './ceconnect/ceconnect.module';
import { TicketsModule } from './tickets/tickets.module';
import { CatalogModule } from './catalog/catalog.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), CeconnectModule, TicketsModule, CatalogModule],
})
export class AppModule {}
