import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  IsEmail, IsEnum, IsOptional, IsString, MinLength,
} from 'class-validator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { UsersService } from './users.service';

class CreateUserDto {
  @IsString() name!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsString() phone?: string;
  @IsString() @MinLength(6) password!: string;
  @IsEnum(Role) role!: Role;
}
class UpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() active?: boolean;
  @IsOptional() @IsEnum(Role) role?: Role;
}

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@Query('role') role?: Role) { return this.users.list(role); }

  @Get(':id')
  byId(@Param('id') id: string) { return this.users.findById(id); }

  @Post()
  @Audit('CREATE', 'User')
  create(@Body() dto: CreateUserDto) { return this.users.create(dto); }

  @Patch(':id')
  @Audit('UPDATE', 'User')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }

  @Delete(':id')
  @Audit('DELETE', 'User')
  remove(@Param('id') id: string) { return this.users.remove(id); }
}
