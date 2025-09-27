import { Module } from '@nestjs/common';
import { PocController } from './poc.controller';
import { PocService } from './poc.service';

@Module({
  imports: [],
  controllers: [PocController],
  providers: [PocService],
})
export class PocModule {}
