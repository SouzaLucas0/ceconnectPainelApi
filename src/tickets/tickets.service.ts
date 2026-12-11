import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CeconnectService,
  CeconnectMessage,
  TicketStatus,
  CeconnectPagination,
} from '../ceconnect/ceconnect.service';

export interface PanelMessage {
  id: string;
  body: string;
  sender: string | null; // nome do atendente, extraído do body quando vier no formato "*Nome*:"
  fromMe: boolean;
  mediaType: string;
  mediaUrl: string | null;
  fileName: string | null;
  createdAt: string;
}

/** O zpro coloca o nome do atendente no início do body: "*Lucas Souza*:\n texto". */
function normalizeMessage(m: CeconnectMessage): PanelMessage {
  const raw = m.body ?? '';
  const match = raw.match(/^\*(.+?)\*:\n\s?/);
  return {
    id: m.id,
    body: match ? raw.slice(match[0].length) : raw,
    sender: match ? match[1] : null,
    fromMe: m.fromMe,
    mediaType: m.mediaType,
    mediaUrl: m.mediaUrl,
    fileName: m.fileName,
    createdAt: m.createdAt,
  };
}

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
        const messages = await this.messagesOf(String(ticket.id));
        return { ticket, messages };
      }),
    );

    const pagination: Record<string, CeconnectPagination> = {};
    opts.statuses.forEach((status, i) => (pagination[status] = lists[i].pagination));

    return { pagination, items };
  }

  async messagesOf(ticketId: string): Promise<PanelMessage[]> {
    const res = await this.ceconnect.showAllMessages(ticketId);
    return res.data
      .filter((m) => !m.isDeleted)
      .map(normalizeMessage)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
}
