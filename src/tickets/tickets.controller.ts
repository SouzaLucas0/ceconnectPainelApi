import { Controller, Get, Param, Query } from '@nestjs/common';
import { TicketsService } from './tickets.service';

@Controller('api/tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  list(@Query('limit') limit?: string) {
    return this.tickets.listWithMessages(limit ? Number(limit) : 20);
  }

  @Get(':id/messages')
  messages(@Param('id') id: string) {
    return this.tickets.messagesOf(id);
  }
}
