import { Injectable } from '@nestjs/common';
import { ZproService, TicketStatus } from '../zpro/zpro.service';

@Injectable()
export class TicketsService {
  constructor(private readonly zpro: ZproService) {}

  async listWithMessages(opts: { status: TicketStatus; pageNumber?: number; searchParam?: string }) {
    const list = await this.zpro.listTickets({
      status: opts.status,
      pageNumber: opts.pageNumber ?? 1,
      searchParam: opts.searchParam,
    });

    const results = await Promise.all(
      list.data.map(async (ticket) => {
        const messages = await this.zpro.showAllMessages(ticket.id);
        return { ticket, messages };
      }),
    );

    return { pagination: list.pagination, items: results };
  }

  async messagesOf(ticketId: string) {
    return this.zpro.showAllMessages(ticketId);
  }
}
