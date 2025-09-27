/* eslint-disable @typescript-eslint/no-floating-promises */
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { PocModule } from './poc.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    PocModule,
    {
      transport: Transport.TCP,
      options: {
        port: parseInt(process.env.PORT || '3002', 10),
      },
    },
  );
  await app.listen();
}
bootstrap();
