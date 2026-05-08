import {
  Body, Controller, Delete, Get, Injectable, Module, Param, Post,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId }, include: { product: true },
    });
  }
  add(userId: string, productId: string) {
    return this.prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      update: {}, create: { userId, productId },
    });
  }
  remove(userId: string, productId: string) {
    return this.prisma.favorite.deleteMany({ where: { userId, productId } });
  }
}

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly svc: FavoritesService) {}
  @Get() list(@CurrentUser('sub') userId: string) { return this.svc.list(userId); }
  @Post(':productId') add(@CurrentUser('sub') userId: string, @Param('productId') productId: string) {
    return this.svc.add(userId, productId);
  }
  @Delete(':productId') remove(@CurrentUser('sub') userId: string, @Param('productId') productId: string) {
    return this.svc.remove(userId, productId);
  }
}

@Module({ controllers: [FavoritesController], providers: [FavoritesService] })
export class FavoritesModule {}
