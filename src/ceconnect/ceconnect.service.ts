import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type TicketStatus = 'open' | 'pending' | 'closed';

export interface ListTicketsParams {
  pageNumber?: number;
  status: TicketStatus;
  searchParam?: string;
  queuesIds?: number[];
  whatsappIds?: number[];
}

export interface CeconnectMessage {
  id: string;
  body: string | null;
  fromMe: boolean;
  mediaType: string;
  mediaUrl: string | null;
  fileName: string | null;
  status: string;
  isDeleted: boolean;
  ticketId: number;
  contactId: number;
  userId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CeconnectQueue {
  id: number;
  queue: string;
  color: string;
  isActive: boolean;
}

export interface CeconnectChannel {
  id: number;
  name: string;
  type: string;
  status: string;
  number: string | null;
  isActive: boolean;
  tokenAPI?: string; // sensível: não é repassado ao painel
  wabaId?: string | null;
}

export interface CeconnectPagination {
  total: number;
  hasMore: boolean;
}

export interface CeconnectListResponse<T> {
  success: boolean;
  data: T[];
  pagination: CeconnectPagination;
}

@Injectable()
export class CeconnectService {
  private readonly baseUrl: string;
  private readonly apiId: string;
  private readonly token: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.getOrThrow<string>('CECONNECT_BASE_URL');
    this.apiId = this.config.getOrThrow<string>('CECONNECT_API_ID');
    this.token = this.config.getOrThrow<string>('CECONNECT_TOKEN');
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}/v2/api/external/${this.apiId}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
        ...(init.headers ?? {}),
      },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new HttpException(`ceconnect respondeu ${res.status}: ${body}`, HttpStatus.BAD_GATEWAY);
    }

    return res.json() as Promise<T>;
  }

  listTickets(params: ListTicketsParams): Promise<CeconnectListResponse<any>> {
    const query = new URLSearchParams({ status: params.status });
    if (params.pageNumber) query.set('pageNumber', String(params.pageNumber));
    if (params.searchParam) query.set('searchParam', params.searchParam);
    if (params.queuesIds?.length) query.set('queuesIds', params.queuesIds.join(','));
    if (params.whatsappIds?.length) query.set('whatsappIds', params.whatsappIds.join(','));
    return this.request(`/listTickets?${query.toString()}`, { method: 'GET' });
  }

  listQueues(): Promise<{ success: boolean; data: CeconnectQueue[]; pagination: CeconnectPagination }> {
    return this.request('/listQueues', { method: 'GET' });
  }

  listChannels(): Promise<{ success: boolean; data: CeconnectChannel[]; pagination: CeconnectPagination }> {
    return this.request('/listChannels', { method: 'GET' });
  }

  showAllMessages(ticketId: number | string): Promise<{ success: boolean; data: CeconnectMessage[] }> {
    return this.request('/showAllMessages', {
      method: 'POST',
      body: JSON.stringify({ ticket: ticketId }),
    });
  }
}
