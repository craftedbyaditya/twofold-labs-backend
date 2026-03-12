import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repository/user.repository';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly repo: UserRepository) {}

  create(dto: CreateUserDto): Promise<User> {
    return this.repo.create({
      email: dto.email,
      password: dto.password, // TODO: hash password
    });
  }

  findAll(): Promise<User[]> {
    return this.repo.findAll();
  }

  findOne(id: number): Promise<User> {
    return this.repo.findOne(id);
  }

  update(id: number, dto: UpdateUserDto): Promise<User> {
    return this.repo.update(id, dto as any);
  }

  remove(id: number): Promise<User> {
    return this.repo.remove(id);
  }
}
