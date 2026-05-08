import {
  IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DeliveryType, PaymentMethod } from '@prisma/client';

export class OrderItemAdditionalDto {
  @IsString() additionalId!: string;
  @IsNumber() quantity!: number;
}
export class OrderItemDto {
  @IsString() productId!: string;
  @IsNumber() quantity!: number;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true })
  @Type(() => OrderItemAdditionalDto)
  additionals?: OrderItemAdditionalDto[];
}

export class CreateOrderDto {
  @IsString() @IsNotEmpty() customerName!: string;
  @IsString() @IsNotEmpty() customerPhone!: string;
  @IsEnum(DeliveryType) deliveryType!: DeliveryType;
  @IsOptional() @IsString() addressId?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() couponCode?: string;
  @IsOptional() @IsNumber() changeFor?: number;
  @IsEnum(PaymentMethod) paymentMethod!: PaymentMethod;
  @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemDto)
  items!: OrderItemDto[];
}
