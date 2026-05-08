import {
  CallHandler, ExecutionContext, Injectable, NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Persiste eventos administrativos sensíveis na tabela AuditLog.
 * Ativado via decorator @Audit() (ver decorator).
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
    const handler = ctx.getHandler();
    const audit = Reflect.getMetadata('audit', handler);
    if (!audit) return next.handle();

    const req = ctx.switchToHttp().getRequest();
    const userId = req.user?.sub ?? null;
    const ip = req.ip;
    const ua = req.headers['user-agent'];
    const requestId = req.requestId;

    return next.handle().pipe(
      tap(async (after) => {
        try {
          await this.prisma.auditLog.create({
            data: {
              userId,
              action: audit.action,
              entity: audit.entity,
              entityId: after?.id ?? req.params?.id ?? null,
              after: after ? JSON.parse(JSON.stringify(after)) : undefined,
              ip,
              userAgent: ua,
              requestId,
            },
          });
        } catch { /* não quebrar request */ }
      }),
    );
  }
}
