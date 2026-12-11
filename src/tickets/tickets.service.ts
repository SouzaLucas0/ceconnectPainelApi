import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CeconnectService, TicketStatus, CeconnectPagination } from '../ceconnect/ceconnect.service';

export const ALL_STATUSES: TicketStatus[] = ['open', 'pending', 'closed'];

@Injectable()
export class TicketsService {
  constructor(
    private readonly ceconnect: CeconnectService,
    private readonly config: ConfigService,
  ) {}

  /** Status padrão vem do .env (CECONNECT_STATUSES). Para testes: "open". Produção: "open,pending,closed". */
  defaultStatuses(): TicketStatus[] {
    const raw = this.config.get<string>('CECONNECT_STATUSES') ?? 'open';
    return raw.split(',').map((s) => s.trim()).filter(Boolean) as TicketStatus[];
  }

  async listWithMessages(opts: {
    statuses: TicketStatus[];
    pageNumber?: number;
    searchParam?: string;
  }) {
    const lists = await Promise.all(
      opts.statuses.map((status) =>
        this.ceconnect.listTickets({ status, pageNumber: opts.pageNumber, searchParam: opts.searchParam }),
      ),
    );

    const tickets = lists.flatMap((l) => l.data);

    const items = await Promise.all(
      tickets.map(async (ticket) => {
        const messages = await this.ceconnect.showAllMessages(ticket.id);
        return { ticket, messages };
      }),
    );

    const pagination: Record<string, CeconnectPagination> = {};
    opts.statuses.forEach((status, i) => (pagination[status] = lists[i].pagination));

    return { pagination, items };
  }

  async messagesOf(ticketId: string) {
    return this.ceconnect.showAllMessages(ticketId);
  }
}
