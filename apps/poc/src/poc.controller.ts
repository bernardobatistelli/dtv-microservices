/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { CreatePocDto } from '@app/contracts/poc/create-poc.dto';
import { POC_PATTERNS } from '@app/contracts/poc/poc.patterns';
import { UpdatePocDto } from '@app/contracts/poc/update-poc.dto';
import { PocService } from './poc.service';

@Controller()
export class PocController {
  constructor(private readonly pocService: PocService) {}

  @MessagePattern(POC_PATTERNS.CREATE)
  create(@Payload() createPocDto: CreatePocDto) {
    return this.pocService.create(createPocDto);
  }

  @MessagePattern(POC_PATTERNS.FIND_ALL)
  findAll() {
    return this.pocService.findAll();
  }

  @MessagePattern(POC_PATTERNS.FIND_ONE)
  findOne(@Payload() id: number) {
    return this.pocService.findOne(id);
  }

  @MessagePattern(POC_PATTERNS.UPDATE)
  update(@Payload() payload: { id: number; updatePocDto: UpdatePocDto }) {
    return this.pocService.update(payload.id, payload.updatePocDto);
  }

  @MessagePattern(POC_PATTERNS.REMOVE)
  remove(@Payload() id: number) {
    return this.pocService.remove(id);
  }
}
