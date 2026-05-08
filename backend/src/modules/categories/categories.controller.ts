import {
  Body, Controller, Delete, Get, Param, Patch, Post,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { IsBoolean, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { CategoriesService } from './categories.service';

class CreateCategoryDto {
  @IsString() @MinLength(2) name!: string;
  @IsString() slug!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() image?: string;
  @IsOptional() @IsInt() position?: number;
}
class UpdateCategoryDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() image?: string;
  @IsOptional() @IsInt() position?: number;
  @IsOptional() @IsBoolean() active?: boolean;
}

@Controller('categories')
export class CategoriesController {
  constructor(private readonly svc: CategoriesService) {}

  @Public() @Get() list() { return this.svc.list(); }

  @Roles(Role.ADMIN, Role.MANAGER) @Get('all')
  all() { return this.svc.listAll(); }

  @Roles(Role.ADMIN, Role.MANAGER) @Post() @Audit('CREATE', 'Category')
  create(@Body() dto: CreateCategoryDto) { return this.svc.create(dto); }

  @Roles(Role.ADMIN, Role.MANAGER) @Patch(':id') @Audit('UPDATE', 'Category')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) { return this.svc.update(id, dto); }

  @Roles(Role.ADMIN) @Delete(':id') @Audit('DELETE', 'Category')
  remove(@Param('id') id: string) { return this.svc.remove(id); }
}
