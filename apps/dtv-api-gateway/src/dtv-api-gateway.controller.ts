import { Controller, Get } from '@nestjs/common';
import { DtvApiGatewayService } from './dtv-api-gateway.service';

@Controller()
export class DtvApiGatewayController {
  constructor(private readonly dtvApiGatewayService: DtvApiGatewayService) {}

  @Get()
  getHello(): string {
    return this.dtvApiGatewayService.getHello();
  }
}
