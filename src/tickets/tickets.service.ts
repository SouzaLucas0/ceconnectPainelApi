import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ZproService, TicketStatus, ZproPagination } from '../zpro/zpro.service';

export const ALL_STATUSES: TicketStatus[] = ['open', 'pending', 'closed'];

@Injectable()
export class TicketsService {
  constructor(
    private readonly zpro: ZproService,
    private readonly config: ConfigService,
  ) {}

  /** Status padrão vem do .env (ZPRO_STATUSES). Para testes: "open". Produção: "open,pending,closed". */
  defaultStatuses(): TicketStatus[] {
    const raw = this.config.get<string>('ZPRO_STATUSES') ?? 'open';
    return raw.split(',').map((s) => s.trim()).filter(Boolean) as TicketStatus[];
  }

  async listWithMessages(opts: {
    statuses: TicketStatus[];
    pageNumber?: number;
    searchParam?: string;
  }) {
    const lists = await Promise.all(
      opts.statuses.map((status) =>
        this.zpro.listTickets({ status, pageNumber: opts.pageNumber, searchParam: opts.searchParam }),
      ),
    );

    const tickets = lists.flatMap((l) => l.data);

    const items = await Promise.all(
      tickets.map(async (ticket) => {
        const messages = await this.zpro.showAllMessages(ticket.id);
        return { ticket, messages };
      }),
    );

    const pagination: Record<string, ZproPagination> = {};
    opts.statuses.forEach((status, i) => (pagination[status] = lists[i].pagination));

    return { pagination, items };
  }

  async messagesOf(ticketId: string) {
    return this.zpro.showAllMessages(ticketId);
  }
}
