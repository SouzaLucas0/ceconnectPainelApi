import { BadRequestException, Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { TicketsService, ALL_STATUSES } from './tickets.service';
import { TicketStatus } from '../ceconnect/ceconnect.service';
import { AuthGuard } from '../auth/auth.guard';

function parseIds(raw?: string): number[] | undefined {
  if (!raw) return undefined;
  const ids = raw.split(',').map((x) => Number(x.trim())).filter((n) => Number.isInteger(n));
  return ids.length ? ids : undefined;
}

@Controller('api/tickets')
@UseGuards(AuthGuard)
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  list(
    @Query('status') status?: string, // "open" ou "open,pending,closed"; sem valor usa CECONNECT_STATUSES
    @Query('page') page?: string,
    @Query('search') search?: string,
    @Query('queues') queues?: string,
    @Query('channels') channels?: string,
  ) {
    const statuses = status
      ? (status.split(',').map((s) => s.trim()) as TicketStatus[])
      : this.tickets.defaultStatuses();

    const invalid = statuses.filter((s) => !ALL_STATUSES.includes(s));
    if (invalid.length) {
      throw new BadRequestException(`status inválido: ${invalid.join(', ')}. Use: ${ALL_STATUSES.join(', ')}`);
    }

    return this.tickets.listWithMessages({
      statuses,
      pageNumber: page ? Number(page) : undefined,
      searchParam: search,
      queuesIds: parseIds(queues),
      whatsappIds: parseIds(channels),
    });
  }

  @Get(':id/messages')
  messages(@Param('id') id: string) {
    return this.tickets.messagesOf(id);
  }
}
