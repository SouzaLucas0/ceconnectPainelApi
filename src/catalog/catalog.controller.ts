import { Controller, Get, UseGuards } from '@nestjs/common';
import { CeconnectService } from '../ceconnect/ceconnect.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('api')
@UseGuards(AuthGuard)
export class CatalogController {
  constructor(private readonly ceconnect: CeconnectService) {}

  /** Filas disponíveis para filtrar tickets (use o id em ?queues=). */
  @Get('queues')
  async queues() {
    const res = await this.ceconnect.listQueues();
    return res.data.map((q) => ({ id: q.id, name: q.queue, color: q.color, isActive: q.isActive }));
  }

  /** Canais disponíveis para filtrar tickets (use o id em ?channels=). Não expõe tokens. */
  @Get('channels')
  async channels() {
    const res = await this.ceconnect.listChannels();
    return res.data.map((c) => ({
      id: c.id,
      name: c.name.trim(),
      type: c.type,
      status: c.status,
      isActive: c.isActive,
    }));
  }
}
