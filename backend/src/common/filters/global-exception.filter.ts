import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException,
  HttpStatus, Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = exception instanceof HttpException
      ? exception.getResponse()
      : { message: 'Erro interno' };

    const message = typeof payload === 'string'
      ? payload
      : (payload as any).message ?? 'Erro';

    const requestId = (req as any).requestId;

    this.logger.error(JSON.stringify({
      requestId,
      method: req.method,
      url: req.url,
      status,
      message,
      stack: exception instanceof Error ? exception.stack : undefined,
    }));

    res.status(status).json({
      success: false,
      statusCode: status,
      requestId,
      path: req.url,
      timestamp: new Date().toISOString(),
      message,
      errors: typeof payload === 'object' ? (payload as any).errors : undefined,
    });
  }
}
