import {
  Body, Controller, Delete, Get, Module, Param, Patch, Post, Injectable,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  IsBoolean, IsNumber, IsOptional, IsPositive, IsString,
} from 'class-validator';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdditionalsService {
  constructor(private readonly prisma: PrismaService) {}
  list() { return this.prisma.additional.findMany({ where: { active: true } }); }
  listAll() { return this.prisma.additional.findMany(); }
  create(data: any) { return this.prisma.additional.create({ data }); }
  update(id: string, data: any) { return this.prisma.additional.update({ where: { id }, data }); }
  remove(id: string) { return this.prisma.additional.update({ where: { id }, data: { active: false } }); }
}

class CreateAdditionalDto {
  @IsString() name!: string;
  @IsNumber() @IsPositive() price!: number;
}
class UpdateAdditionalDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsNumber() price?: number;
  @IsOptional() @IsBoolean() active?: boolean;
}

@Controller('additionals')
export class AdditionalsController {
  constructor(private readonly svc: AdditionalsService) {}
  @Public() @Get() list() { return this.svc.list(); }
  @Roles(Role.ADMIN, Role.MANAGER) @Get('all') all() { return this.svc.listAll(); }
  @Roles(Role.ADMIN, Role.MANAGER) @Post() @Audit('CREATE', 'Additional')
  create(@Body() dto: CreateAdditionalDto) { return this.svc.create(dto); }
  @Roles(Role.ADMIN, Role.MANAGER) @Patch(':id') @Audit('UPDATE', 'Additional')
  update(@Param('id') id: string, @Body() dto: UpdateAdditionalDto) { return this.svc.update(id, dto); }
  @Roles(Role.ADMIN) @Delete(':id') @Audit('DELETE', 'Additional')
  remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({ controllers: [AdditionalsController], providers: [AdditionalsService] })
export class AdditionalsModule {}
