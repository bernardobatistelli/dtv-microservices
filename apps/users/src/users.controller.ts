/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { UserDto } from '@app/contracts/users/user.dto';
import { USER_PATTERNS } from '@app/contracts/users/users.patterns';
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Message pattern - NestJS decorator
  // Similar à um Controller em uma API REST
  // Usado para casos que o serviço irá retornar uma resposta!
  // Se não houver resposta, usar o @EventPattern

  // Convenção: nome do domínio + operação
  @MessagePattern(USER_PATTERNS.FIND_ALL)
  findAll(): UserDto[] {
    return this.usersService.findAll();
  }
}
