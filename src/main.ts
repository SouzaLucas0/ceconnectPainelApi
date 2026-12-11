import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const origin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
  app.enableCors({ origin: origin.split(',').map((o) => o.trim()) });
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
