import { Module } from '@nestjs/common';
import { DtvApiGatewayController } from './dtv-api-gateway.controller';
import { DtvApiGatewayService } from './dtv-api-gateway.service';
import { PocModule } from './poc/poc.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [UsersModule, PocModule],
  controllers: [DtvApiGatewayController],
  providers: [DtvApiGatewayService],
})
export class DtvApiGatewayModule {}
