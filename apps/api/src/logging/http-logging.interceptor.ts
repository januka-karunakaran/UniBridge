import {
  type CallHandler,
  type ExecutionContext,
  HttpException,
  Injectable,
  type NestInterceptor,
} from "@nestjs/common";
import type { Response } from "express";
import { type Observable, throwError } from "rxjs";
import { catchError, tap } from "rxjs/operators";

import type { ActorRequest } from "../authz/authz.types";
import { StructuredLoggerService } from "./redacted-logger";

/**
 * Emits structured, correlation-ID-tagged access logs without recording secrets,
 * authorization headers, cookies, or request bodies.
 */
@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: StructuredLoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== "http") {
      return next.handle();
    }

    const http = context.switchToHttp();
    const req = http.getRequest<ActorRequest>();
    const res = http.getResponse<Response>();
    const startedAt = Date.now();
    const method = req.method;
    const path = req.originalUrl || req.url || "/";
    const requestId = req.requestId ?? "unknown";
    const userId = req.actor?.userId;

    return next.handle().pipe(
      tap(() => {
        this.logger.log("http_request_completed", "HTTP", {
          requestId,
          method,
          path,
          statusCode: res.statusCode,
          durationMs: Date.now() - startedAt,
          ...(userId ? { userId } : {}),
        });
      }),
      catchError((error: unknown) => {
        const statusCode =
          error instanceof HttpException ? error.getStatus() : 500;
        const level = statusCode >= 500 ? "error" : "warn";
        const metadata = {
          requestId,
          method,
          path,
          statusCode,
          durationMs: Date.now() - startedAt,
          ...(userId ? { userId } : {}),
        };
        if (level === "error") {
          this.logger.error("http_request_failed", metadata, "HTTP");
        } else {
          this.logger.warn("http_request_rejected", "HTTP", metadata);
        }
        return throwError(() => error);
      }),
    );
  }
}
