import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Every route starts with /api/v1
  app.setGlobalPrefix('api/v1');

  // Checks every incoming body against its DTO.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // removes fields that are not in the DTO
      transform: true, // turns the plain body into a DTO object
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  await app.listen(process.env.PORT ?? 8089);
}
await bootstrap();
