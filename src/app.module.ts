import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CeconnectModule } from './ceconnect/ceconnect.module';
import { TicketsModule } from './tickets/tickets.module';
import { CatalogModule } from './catalog/catalog.module';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    CeconnectModule,
    TicketsModule,
    CatalogModule,
    ClientsModule,
  ],
})
export class AppModule {}
