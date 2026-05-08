import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(from?: Date, to?: Date) {
    const start = from ?? new Date(new Date().setHours(0, 0, 0, 0));
    const end = to ?? new Date();

    const [orders, agg, topItems, byDay] = await Promise.all([
      this.prisma.order.count({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELED' } },
      }),
      this.prisma.order.aggregate({
        where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELED' } },
        _sum: { total: true },
        _avg: { total: true },
      }),
      this.prisma.orderItem.groupBy({
        by: ['productName'],
        where: { order: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELED' } } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
      this.prisma.$queryRawUnsafe<Array<{ day: Date; total: number }>>(
        `SELECT date_trunc('day', "createdAt") AS day, SUM("total")::float AS total
         FROM "Order"
         WHERE "createdAt" BETWEEN $1 AND $2 AND "status" <> 'CANCELED'
         GROUP BY 1 ORDER BY 1`,
        start, end,
      ).catch(() => []),
    ]);

    return {
      ordersCount: orders,
      revenue: Number(agg._sum.total ?? 0),
      avgTicket: Number(agg._avg.total ?? 0),
      topProducts: topItems.map(t => ({ name: t.productName, sold: t._sum.quantity })),
      revenueByDay: byDay,
    };
  }
}

@Controller('dashboard')
@Roles(Role.ADMIN, Role.MANAGER)
export class DashboardController {
  constructor(private readonly svc: DashboardService) {}
  @Get() overview(@Query('from') from?: string, @Query('to') to?: string) {
    return this.svc.overview(from ? new Date(from) : undefined, to ? new Date(to) : undefined);
  }
}

@Module({ controllers: [DashboardController], providers: [DashboardService] })
export class DashboardModule {}
