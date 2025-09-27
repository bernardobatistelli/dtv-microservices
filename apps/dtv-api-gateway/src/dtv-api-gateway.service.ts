import { Injectable } from '@nestjs/common';

@Injectable()
export class DtvApiGatewayService {
  getHello(): string {
    return 'Hello World!';
  }
}
