import { Injectable, type LoggerService } from "@nestjs/common";

import { AppConfigService } from "../config/app-config.service";

export type LogLevelName = "error" | "warn" | "info" | "debug";

const LOG_PRIORITY: Record<LogLevelName, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const SENSITIVE_KEY_REGEX =
  /(password|passcode|secret|token|authorization|cookie|credential|api[-_]?key|database[-_]?url|redis[-_]?url|jwt)/i;

/**
 * Redacts connection strings, Bearer tokens, and JWT strings from arbitrary text.
 */
export function redactLogString(raw: string): string {
  return raw
    .replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "postgresql://[REDACTED]")
    .replace(/rediss?:\/\/[^\s'"]+/gi, "redis://[REDACTED]")
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]")
    .replace(
      /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
      "[REDACTED_JWT]",
    );
}

/**
 * Recursively redacts sensitive fields and credential strings before logging.
 */
export function redactLogValue(value: unknown, depth = 0): unknown {
  if (depth > 5) {
    return "[MAX_DEPTH]";
  }
  if (typeof value === "string") {
    return redactLogString(value);
  }
  if (
    value === null ||
    value === undefined ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactLogString(value.message),
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactLogValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_REGEX.test(key)) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = redactLogValue(entry, depth + 1);
      }
    }
    return out;
  }
  return "[UNSERIALIZABLE]";
}

export interface LogEntry {
  timestamp: string;
  level: LogLevelName;
  service: string;
  context: string;
  message: string;
  metadata?: unknown;
}

/**
 * Structured single-line JSON logger with automatic secret/PII redaction.
 */
@Injectable()
export class StructuredLoggerService implements LoggerService {
  private sink: (line: string) => void = (line: string) =>
    process.stdout.write(`${line}\n`);

  constructor(private readonly config: AppConfigService) {}

  setSink(sink: (line: string) => void): void {
    this.sink = sink;
  }

  log(message: unknown, context = "Application", metadata?: unknown): void {
    this.emit("info", message, context, metadata);
  }

  error(
    message: unknown,
    traceOrMeta?: unknown,
    context = "Application",
  ): void {
    const meta =
      typeof traceOrMeta === "string" ? { trace: traceOrMeta } : traceOrMeta;
    this.emit("error", message, context, meta);
  }

  warn(message: unknown, context = "Application", metadata?: unknown): void {
    this.emit("warn", message, context, metadata);
  }

  debug(message: unknown, context = "Application", metadata?: unknown): void {
    this.emit("debug", message, context, metadata);
  }

  verbose(message: unknown, context = "Application", metadata?: unknown): void {
    this.emit("debug", message, context, metadata);
  }

  private emit(
    level: LogLevelName,
    rawMessage: unknown,
    context: string,
    metadata?: unknown,
  ): void {
    const configuredPriority = LOG_PRIORITY[this.config.logLevel] ?? LOG_PRIORITY.info;
    if (LOG_PRIORITY[level] > configuredPriority) {
      return;
    }

    const message =
      typeof rawMessage === "string"
        ? redactLogString(rawMessage)
        : JSON.stringify(redactLogValue(rawMessage));

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      service: this.config.appName,
      context,
      message,
      ...(metadata !== undefined ? { metadata: redactLogValue(metadata) } : {}),
    };

    this.sink(JSON.stringify(entry));
  }
}
