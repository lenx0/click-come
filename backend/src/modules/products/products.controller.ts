import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsPositive, IsString, MinLength,
} from 'class-validator';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { ProductsService } from './products.service';

class CreateProductDto {
  @IsString() @MinLength(2) name!: string;
  @IsString() slug!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() ingredients?: string;
  @IsNumber() @IsPositive() price!: number;
  @IsOptional() @IsNumber() promoPrice?: number;
  @IsOptional() @IsString() image?: string;
  @IsString() categoryId!: string;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() available?: boolean;
  @IsOptional() @IsBoolean() trackStock?: boolean;
  @IsOptional() @IsInt() stock?: number;
  @IsOptional() @IsInt() prepTimeMin?: number;
  @IsOptional() @IsArray() additionals?: { additionalId: string; required?: boolean; maxQuantity?: number }[];
}
class UpdateProductDto extends CreateProductDto {}

@Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}

  @Public() @Get()
  list(
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('featured') featured?: string,
  ) {
    return this.svc.list({
      search,
      categoryId,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
    });
  }

  @Public() @Get('top') top() { return this.svc.topSelling(); }

  @Public() @Get(':slug') bySlug(@Param('slug') slug: string) {
    return this.svc.bySlug(slug);
  }

  @Roles(Role.ADMIN, Role.MANAGER) @Post() @Audit('CREATE', 'Product')
  create(@Body() dto: CreateProductDto) { return this.svc.create(dto); }

  @Roles(Role.ADMIN, Role.MANAGER) @Patch(':id') @Audit('UPDATE', 'Product')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) { return this.svc.update(id, dto); }

  @Roles(Role.ADMIN) @Delete(':id') @Audit('DELETE', 'Product')
  remove(@Param('id') id: string) { return this.svc.remove(id); }
}
