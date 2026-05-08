import {
  Body, Controller, Get, Injectable, Module, Param, Post,
} from '@nestjs/common';
import { Role, StockMovementType } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StockService {
  constructor(private readonly prisma: PrismaService) {}
  movements(productId: string) {
    return this.prisma.stockMovement.findMany({
      where: { productId }, orderBy: { createdAt: 'desc' }, take: 200,
    });
  }
  async move(productId: string, type: StockMovementType, quantity: number, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      const delta = type === 'IN' ? quantity : type === 'OUT' ? -quantity : 0;
      if (delta !== 0) {
        await tx.product.update({
          where: { id: productId },
          data: { stock: { increment: delta } },
        });
      } else if (type === 'ADJUSTMENT') {
        await tx.product.update({ where: { id: productId }, data: { stock: quantity } });
      }
      return tx.stockMovement.create({
        data: { productId, type, quantity, reason },
      });
    });
  }
}

class StockMoveDto {
  @IsEnum(StockMovementType) type!: StockMovementType;
  @IsInt() quantity!: number;
  @IsOptional() @IsString() reason?: string;
}

@Controller('stock')
@Roles(Role.ADMIN, Role.MANAGER)
export class StockController {
  constructor(private readonly svc: StockService) {}
  @Get(':productId') movements(@Param('productId') productId: string) {
    return this.svc.movements(productId);
  }
  @Post(':productId') @Audit('STOCK_MOVE', 'Product')
  move(@Param('productId') productId: string, @Body() dto: StockMoveDto) {
    return this.svc.move(productId, dto.type, dto.quantity, dto.reason);
  }
}

@Module({ controllers: [StockController], providers: [StockService] })
export class StockModule {}
