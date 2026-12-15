import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Response } from "express";

import type {
  ApiErrorCode,
  ApiErrorEnvelope,
  ApiFieldError,
  ApiHttpExceptionPayload,
} from "./api-error.types";
import type { RequestWithContext } from "./request-id.middleware";

const STATUS_TO_CODE: Record<number, ApiErrorCode> = {
  [HttpStatus.BAD_REQUEST]: "BAD_REQUEST",
  [HttpStatus.UNAUTHORIZED]: "UNAUTHORIZED",
  [HttpStatus.FORBIDDEN]: "FORBIDDEN",
  [HttpStatus.NOT_FOUND]: "NOT_FOUND",
  [HttpStatus.CONFLICT]: "CONFLICT",
  [HttpStatus.TOO_MANY_REQUESTS]: "TOO_MANY_REQUESTS",
  [HttpStatus.SERVICE_UNAVAILABLE]: "SERVICE_UNAVAILABLE",
};

function mapStatusToCode(statusCode: number): ApiErrorCode {
  return STATUS_TO_CODE[statusCode] ?? (statusCode >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST");
}

function normalizeMessage(raw: string | string[] | undefined, fallback: string): string {
  if (Array.isArray(raw)) {
    return raw.filter((item) => typeof item === "string" && item.trim() !== "").join("; ") || fallback;
  }
  if (typeof raw === "string" && raw.trim() !== "") {
    return raw;
  }
  return fallback;
}

/**
 * Formats all HTTP and unhandled exceptions into a deterministic, redacted error envelope.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<RequestWithContext>();
    const res = ctx.getResponse<Response>();

    const requestId = req.requestId ?? "unknown";
    const path = req.originalUrl || req.url || "/";
    const timestamp = new Date().toISOString();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let code: ApiErrorCode = "INTERNAL_ERROR";
    let message = "An unexpected internal error occurred";
    let details: ApiFieldError[] | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const rawResponse = exception.getResponse();
      if (typeof rawResponse === "string") {
        code = mapStatusToCode(statusCode);
        message = rawResponse;
      } else if (rawResponse && typeof rawResponse === "object") {
        const payload = rawResponse as ApiHttpExceptionPayload;
        code = payload.code ?? mapStatusToCode(statusCode);
        message = normalizeMessage(payload.message, exception.message);
        if (Array.isArray(payload.details) && payload.details.length > 0) {
          details = payload.details;
        }
      } else {
        code = mapStatusToCode(statusCode);
        message = exception.message;
      }
    } else {
      const errorName = exception instanceof Error ? exception.name : "UnknownError";
      this.logger.error(
        `Unhandled exception on ${req.method} ${path} [requestId=${requestId}] (${errorName})`,
      );
    }

    const envelope: ApiErrorEnvelope = {
      error: {
        code,
        message,
        statusCode,
        requestId,
        timestamp,
        path,
        ...(details ? { details } : {}),
      },
    };

    res.status(statusCode).json(envelope);
  }
}
