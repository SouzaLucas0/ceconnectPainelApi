import { Injectable } from '@nestjs/common';
import { ZproService } from '../zpro/zpro.service';

@Injectable()
export class TicketsService {
  constructor(private readonly zpro: ZproService) {}

  async listWithMessages(limit = 20) {
    const raw = await this.zpro.listTickets();
    const tickets: any[] = Array.isArray(raw) ? raw : raw.tickets ?? raw.data ?? [];

    const selected = tickets.slice(0, limit);

    return Promise.all(
      selected.map(async (ticket) => {
        const id = ticket.id ?? ticket.ticketId;
        const messages = await this.zpro.showAllMessages(id);
        return { ticket, messages };
      }),
    );
  }

  async messagesOf(ticketId: string) {
    return this.zpro.showAllMessages(ticketId);
  }
}
