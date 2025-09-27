/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { CreatePocDto } from '@app/contracts/poc/create-poc.dto';
import { PocDto } from '@app/contracts/poc/poc.dto';
import { UpdatePocDto } from '@app/contracts/poc/update-poc.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PocService {
  private pocs: PocDto[] = [
    {
      id: 1,
      name: 'Sample Poc 1',
    },
    {
      id: 2,
      name: 'Sample Poc 2',
    },
  ];

  create(createPocDto: CreatePocDto) {
    const newPoc: PocDto = {
      id: this.pocs.length + 1,
      name: createPocDto.name,
    };
    this.pocs.push(newPoc);
    return newPoc;
  }

  findAll() {
    return this.pocs;
  }

  findOne(id: number) {
    const poc = this.pocs.find((poc) => poc.id === id);
    if (!poc) {
      throw new Error(`POC with ID ${id} not found`);
    }
    return poc;
  }

  update(id: number, updatePocDto: UpdatePocDto) {
    const poc = this.pocs.find((poc) => poc.id === id);
    if (poc) {
      poc.name = updatePocDto.name;
    }
    return poc;
  }

  remove(id: number) {
    this.pocs = this.pocs.filter((poc) => poc.id !== id);
    return { id };
  }
}
