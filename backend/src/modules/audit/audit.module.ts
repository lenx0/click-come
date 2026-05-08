import {
  Controller, Get, Injectable, Module, Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}
  list(filters: { entity?: string; userId?: string; take?: number }) {
    return this.prisma.auditLog.findMany({
      where: {
        ...(filters.entity && { entity: filters.entity }),
        ...(filters.userId && { userId: filters.userId }),
      },
      orderBy: { createdAt: 'desc' },
      take: filters.take ?? 200,
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }
}

@Controller('audit')
@Roles(Role.ADMIN)
export class AuditController {
  constructor(private readonly svc: AuditService) {}
  @Get() list(
    @Query('entity') entity?: string,
    @Query('userId') userId?: string,
    @Query('take') take?: string,
  ) {
    return this.svc.list({ entity, userId, take: take ? Number(take) : undefined });
  }
}

@Module({ controllers: [AuditController], providers: [AuditService] })
export class AuditModule {}
