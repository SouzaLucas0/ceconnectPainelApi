import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CeconnectService,
  CeconnectMessage,
  TicketStatus,
  CeconnectPagination,
} from '../ceconnect/ceconnect.service';

export const ALL_STATUSES: TicketStatus[] = ['open', 'pending', 'closed'];

export interface PanelMessage {
  id: string;
  body: string;
  fromMe: boolean;
  mediaType: string;
  mediaUrl: string | null;
  fileName: string | null;
  createdAt: string;
}

export interface PanelTicket {
  id: number;
  status: string;
  contactName: string | null; // ticket.name no CECONNECT
  contactId: number | null;
  channel: string | null; // ticket.whatsapp.name
  channelId: number | null;
  queue: string | null; // ticket.queue.queue
  queueId: number | null;
  updatedAt: string | null;
}

export interface PanelTicketItem {
  ticket: PanelTicket;
  messages: PanelMessage[];
}

function normalizeMessage(m: CeconnectMessage): PanelMessage {
  return {
    id: m.id,
    body: m.body ?? '',
    fromMe: m.fromMe,
    mediaType: m.mediaType,
    mediaUrl: m.mediaUrl,
    fileName: m.fileName,
    createdAt: m.createdAt,
  };
}

function summarizeTicket(t: any): PanelTicket {
  return {
    id: t.id,
    status: t.status,
    contactName: t.name ?? null,
    contactId: t.contactId ?? null,
    channel: t.whatsapp?.name?.trim() ?? null,
    channelId: t.whatsappId ?? null,
    queue: t.queue?.queue ?? null,
    queueId: t.queueId ?? null,
    updatedAt: t.updatedAt ?? null,
  };
}

@Injectable()
export class TicketsService {
  constructor(
    private readonly ceconnect: CeconnectService,
    private readonly config: ConfigService,
  ) {}

  /** Status padrão vem do .env (CECONNECT_STATUSES). */
  defaultStatuses(): TicketStatus[] {
    const raw = this.config.get<string>('CECONNECT_STATUSES') ?? 'open';
    return raw.split(',').map((s) => s.trim()).filter(Boolean) as TicketStatus[];
  }

  async listWithMessages(opts: {
    statuses: TicketStatus[];
    pageNumber?: number;
    searchParam?: string;
    queuesIds?: number[];
    whatsappIds?: number[];
  }): Promise<{ pagination: Record<string, CeconnectPagination>; items: PanelTicketItem[] }> {
    const lists = await Promise.all(
      opts.statuses.map((status) =>
        this.ceconnect.listTickets({
          status,
          pageNumber: opts.pageNumber,
          searchParam: opts.searchParam,
          queuesIds: opts.queuesIds,
          whatsappIds: opts.whatsappIds,
        }),
      ),
    );

    const tickets = lists.flatMap((l) => l.data).map(summarizeTicket);
    tickets.sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));

    const items = await Promise.all(
      tickets.map(async (ticket) => ({
        ticket,
        messages: await this.messagesOf(String(ticket.id)),
      })),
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
