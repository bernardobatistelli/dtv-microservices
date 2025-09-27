import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PocController } from './poc.controller';
import { PocService } from './poc.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'POC_CLIENT',
        transport: Transport.TCP,
        options: {
          port: 3002,
        },
      },
    ]),
  ],
  providers: [PocService],
  controllers: [PocController],
})
export class PocModule {}
