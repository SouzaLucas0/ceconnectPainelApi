import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: 'http://localhost:5173' }); // ajuste para a origem do seu painel
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
