import {
  Body, Controller, Delete, Get, Injectable, Module, Param, Post,
} from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string) {
    return this.prisma.address.findMany({
      where: { userId, deletedAt: null }, orderBy: { createdAt: 'desc' },
    });
  }
  create(userId: string, data: any) {
    return this.prisma.address.create({ data: { ...data, userId } });
  }
  remove(id: string, userId: string) {
    return this.prisma.address.updateMany({
      where: { id, userId }, data: { deletedAt: new Date() },
    });
  }
}

class CreateAddressDto {
  @IsOptional() @IsString() label?: string;
  @IsString() zip!: string;
  @IsString() street!: string;
  @IsString() number!: string;
  @IsOptional() @IsString() complement?: string;
  @IsString() district!: string;
  @IsString() city!: string;
  @IsString() state!: string;
  @IsOptional() @IsString() reference?: string;
}

@Controller('addresses')
export class AddressesController {
  constructor(private readonly svc: AddressesService) {}
  @Get() list(@CurrentUser('sub') userId: string) { return this.svc.list(userId); }
  @Post() create(@CurrentUser('sub') userId: string, @Body() dto: CreateAddressDto) {
    return this.svc.create(userId, dto);
  }
  @Delete(':id') remove(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.svc.remove(id, userId);
  }
}

@Module({ controllers: [AddressesController], providers: [AddressesService] })
export class AddressesModule {}
