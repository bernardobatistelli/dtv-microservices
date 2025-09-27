/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { USER_PATTERNS } from '@app/contracts/users/users.patterns';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class UsersService {
  constructor(@Inject('USERS_CLIENT') private usersClient: ClientProxy) {}

  findAll() {
    return this.usersClient.send(USER_PATTERNS.FIND_ALL, {});
  }
}
