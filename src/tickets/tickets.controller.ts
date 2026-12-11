import { BadRequestException, Controller, Get, Param, Query } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { TicketStatus } from '../zpro/zpro.service';

const STATUSES: TicketStatus[] = ['open', 'pending', 'closed'];

@Controller('api/tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  list(
    @Query('status') status: string = 'open',
    @Query('page') page?: string,
    @Query('search') search?: string,
  ) {
    if (!STATUSES.includes(status as TicketStatus)) {
      throw new BadRequestException(`status deve ser um de: ${STATUSES.join(', ')}`);
    }
    return this.tickets.listWithMessages({
      status: status as TicketStatus,
      pageNumber: page ? Number(page) : undefined,
      searchParam: search,
    });
  }

  @Get(':id/messages')
  messages(@Param('id') id: string) {
    return this.tickets.messagesOf(id);
  }
}
