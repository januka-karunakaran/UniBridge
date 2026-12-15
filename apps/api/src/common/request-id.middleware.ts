import { randomUUID } from "node:crypto";

import { Injectable, type NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";

export const REQUEST_ID_HEADER = "x-request-id";
const SAFE_REQUEST_ID_REGEX = /^[A-Za-z0-9._-]{8,64}$/;

export interface RequestWithContext extends Request {
  requestId?: string;
}

/**
 * Accepts a safe caller-provided correlation ID or generates a fresh UUID v4.
 */
export function resolveRequestId(rawHeader: string | string[] | undefined): string {
  const candidate = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
  if (typeof candidate === "string" && SAFE_REQUEST_ID_REGEX.test(candidate.trim())) {
    return candidate.trim();
  }
  return randomUUID();
}

/**
 * Attaches a validated correlation ID to each incoming request and HTTP response.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: RequestWithContext, res: Response, next: NextFunction): void {
    const requestId = resolveRequestId(req.headers[REQUEST_ID_HEADER]);
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    next();
  }
}
