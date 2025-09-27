/* eslint-disable @typescript-eslint/no-floating-promises */
import { NestFactory } from '@nestjs/core';
import { DtvApiGatewayModule } from './dtv-api-gateway.module';

async function bootstrap() {
  const app = await NestFactory.create(DtvApiGatewayModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
