import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Global exception filter that standardizes all error responses.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as Record<string, unknown>;
        if (Array.isArray(resp.message)) {
          errors = resp.message as string[];
          message = errors.join('; ');
        } else if (typeof resp.message === 'string') {
          message = resp.message;
        } else if (typeof resp.error === 'string') {
          message = resp.error;
        }
      }
    } else if (exception instanceof AggregateError) {
      const aggregateMessages = exception.errors
        .map((err) =>
          err instanceof Error ? err.message : String(err),
        )
        .filter(Boolean);
      errors = aggregateMessages;
      message =
        aggregateMessages.join('; ') ||
        (process.env.NODE_ENV === 'development'
          ? exception.message
          : 'Internal server error');
      this.logger.error('Aggregate exception:', exception);
    } else if (exception instanceof Error) {
      message =
        process.env.NODE_ENV === 'development'
          ? exception.message
          : 'Internal server error';
      this.logger.error('Unhandled exception:', exception.stack || exception.message);
    } else {
      this.logger.error('Unhandled exception:', exception);
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
