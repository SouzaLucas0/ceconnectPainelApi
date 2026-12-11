import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';

@Controller('api/clients')
@UseGuards(AuthGuard)
export class ClientsController {
  /** Mockado: depois vira cadastro com apiId/token no banco, devolvendo só id interno e nome. */
  @Get()
  list() {
    return [{ id: 1, name: 'EcoCentauro Ji-Paraná' }];
  }
}
