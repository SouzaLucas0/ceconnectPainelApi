import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  // Sessões em memória. Quando entrar o JWT, esta classe passa a emitir e validar tokens.
  private readonly sessions = new Set<string>();

  constructor(private readonly config: ConfigService) {}

  login(password: string): { token: string } {
    const expected = this.config.getOrThrow<string>('PANEL_PASSWORD');
    if (password !== expected) {
      throw new UnauthorizedException('Senha inválida');
    }
    const token = randomBytes(32).toString('hex');
    this.sessions.add(token);
    return { token };
  }

  isValid(token: string | undefined): boolean {
    return !!token && this.sessions.has(token);
  }
}
