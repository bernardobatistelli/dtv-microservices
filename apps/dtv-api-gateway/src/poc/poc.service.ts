/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { PocDto as PocDtoClient } from '@app/contracts/poc/poc.dto';

import { CreatePocDto as CreatePocDtoClient } from '@app/contracts/poc/create-poc.dto';
import { POC_PATTERNS } from '@app/contracts/poc/poc.patterns';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { map } from 'rxjs';
import { CreatePocDto } from './dto/create-poc.dto';
import { PocDto } from './dto/poc.dto';
import { UpdatePocDto } from './dto/update-poc.dto';

@Injectable()
export class PocService {
  constructor(@Inject('POC_CLIENT') private readonly pocClient: ClientProxy) {}

  private mapPocDto(pocDto: PocDtoClient): PocDto {
    return {
      id: pocDto.id,
      name: pocDto.name,
    };
  }

  create(createPocDto: CreatePocDto) {
    return this.pocClient
      .send<PocDtoClient, CreatePocDtoClient>(POC_PATTERNS.CREATE, createPocDto)
      .pipe(map((pocDto) => this.mapPocDto(pocDto)));
  }

  findAll() {
    return this.pocClient.send(POC_PATTERNS.FIND_ALL, {});
  }

  findOne(id: number) {
    return this.pocClient.send(POC_PATTERNS.FIND_ONE, id);
  }

  update(id: number, updatePocDto: UpdatePocDto) {
    return this.pocClient.send(POC_PATTERNS.UPDATE, { id, updatePocDto });
  }

  remove(id: number) {
    return this.pocClient.send(POC_PATTERNS.REMOVE, id);
  }
}
