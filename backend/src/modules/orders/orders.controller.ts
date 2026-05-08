import {
  Body, Controller, Get, Param, Patch, Post, Query, Req,
} from '@nestjs/common';
import { Request } from 'express';
import { OrderStatus, Role } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Public, Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Audit } from '../../common/decorators/audit.decorator';
import { IsEnum, IsOptional, IsString } from 'class-validator';

class UpdateStatusDto {
  @IsEnum(OrderStatus) status!: OrderStatus;
  @IsOptional() @IsString() reason?: string;
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly svc: OrdersService) {}

  @Public() @Post('public')
  createPublic(@Body() dto: CreateOrderDto) { return this.svc.create(dto); }

  @Post() @Audit('CREATE', 'Order')
  create(@Body() dto: CreateOrderDto, @CurrentUser('sub') userId: string) {
    return this.svc.create(dto, userId);
  }

  @Get('mine')
  mine(@CurrentUser('sub') userId: string) {
    return this.svc.list({ userId });
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.ATTENDANT)
  @Get()
  list(
    @Query('status') status?: OrderStatus,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.svc.list({
      status,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    });
  }

  @Roles(Role.ADMIN, Role.MANAGER, Role.KITCHEN, Role.ATTENDANT)
  @Get('kitchen')
  kitchen() { return this.svc.listKitchen(); }

  @Public() @Get(':id')
  byId(@Param('id') id: string) { return this.svc.byId(id); }

  @Roles(Role.ADMIN, Role.MANAGER, Role.KITCHEN, Role.ATTENDANT, Role.DELIVERY)
  @Patch(':id/status')
  @Audit('UPDATE_STATUS', 'Order')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.svc.updateStatus(id, dto.status, dto.reason);
  }
}
