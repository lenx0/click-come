import {
  BadRequestException, Body, Controller, Delete, Get, Injectable,
  Module, NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { CouponType, Role } from '@prisma/client';
import {
  IsBoolean, IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString,
} from 'class-validator';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  list() { return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }); }

  async validate(code: string, subtotal: number) {
    const c = await this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!c || !c.active) throw new NotFoundException('Cupom inválido');
    const now = new Date();
    if (c.validFrom && c.validFrom > now) throw new BadRequestException('Cupom ainda não disponível');
    if (c.validUntil && c.validUntil < now) throw new BadRequestException('Cupom expirado');
    if (c.maxUses && c.usedCount >= c.maxUses) throw new BadRequestException('Cupom esgotado');
    if (c.minOrder && subtotal < Number(c.minOrder)) {
      throw new BadRequestException(`Valor mínimo de R$ ${c.minOrder}`);
    }
    const discount = c.type === 'PERCENT'
      ? +(subtotal * Number(c.value) / 100).toFixed(2)
      : Math.min(Number(c.value), subtotal);
    return { id: c.id, code: c.code, type: c.type, value: c.value, discount };
  }

  create(data: any) {
    return this.prisma.coupon.create({ data: { ...data, code: data.code.toUpperCase() } });
  }

  update(id: string, data: any) { return this.prisma.coupon.update({ where: { id }, data }); }
  remove(id: string) { return this.prisma.coupon.update({ where: { id }, data: { active: false } }); }
}

class CreateCouponDto {
  @IsString() code!: string;
  @IsEnum(CouponType) type!: CouponType;
  @IsNumber() value!: number;
  @IsOptional() @IsNumber() minOrder?: number;
  @IsOptional() @IsInt() maxUses?: number;
  @IsOptional() @IsDateString() validFrom?: string;
  @IsOptional() @IsDateString() validUntil?: string;
  @IsOptional() @IsBoolean() active?: boolean;
}

@Controller('coupons')
export class CouponsController {
  constructor(private readonly svc: CouponsService) {}

  @Public() @Get('validate/:code/:subtotal')
  validate(@Param('code') code: string, @Param('subtotal') subtotal: string) {
    return this.svc.validate(code, Number(subtotal));
  }

  @Roles(Role.ADMIN, Role.MANAGER) @Get() list() { return this.svc.list(); }
  @Roles(Role.ADMIN, Role.MANAGER) @Post() @Audit('CREATE', 'Coupon')
  create(@Body() dto: CreateCouponDto) { return this.svc.create(dto); }
  @Roles(Role.ADMIN, Role.MANAGER) @Patch(':id') @Audit('UPDATE', 'Coupon')
  update(@Param('id') id: string, @Body() dto: Partial<CreateCouponDto>) { return this.svc.update(id, dto); }
  @Roles(Role.ADMIN) @Delete(':id') @Audit('DELETE', 'Coupon')
  remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({ controllers: [CouponsController], providers: [CouponsService], exports: [CouponsService] })
export class CouponsModule {}
