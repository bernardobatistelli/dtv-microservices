import { Test, TestingModule } from '@nestjs/testing';
import { DtvApiGatewayController } from './dtv-api-gateway.controller';
import { DtvApiGatewayService } from './dtv-api-gateway.service';

describe('DtvApiGatewayController', () => {
  let dtvApiGatewayController: DtvApiGatewayController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [DtvApiGatewayController],
      providers: [DtvApiGatewayService],
    }).compile();

    dtvApiGatewayController = app.get<DtvApiGatewayController>(
      DtvApiGatewayController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(dtvApiGatewayController.getHello()).toBe('Hello World!');
    });
  });
});
