import net from "node:net";
import tls from "node:tls";

import { Injectable } from "@nestjs/common";
import type {
  LiveHealthResponse,
  ReadinessResponse,
  RedisHealthStatus,
} from "@unibridge/contracts";

import { AppConfigService } from "../config/app-config.service";
import { PrismaService } from "../database/prisma.service";
import { redactLogString } from "../logging/redacted-logger";

export type { LiveHealthResponse, ReadinessResponse, RedisHealthStatus };

/**
 * Performs a bounded Redis PING check without exposing connection credentials.
 */
export async function probeRedisPing(
  redisUrl: string | undefined,
  timeoutMs = 1500,
): Promise<RedisHealthStatus> {
  if (!redisUrl) {
    return { status: "unconfigured" };
  }

  let parsed: URL;
  try {
    parsed = new URL(redisUrl);
  } catch {
    return { status: "down", error: "Invalid Redis configuration" };
  }

  const host = parsed.hostname;
  const port = parsed.port ? Number(parsed.port) : 6379;
  const isTls = parsed.protocol === "rediss:";
  const password = parsed.password ? decodeURIComponent(parsed.password) : "";
  const username = parsed.username ? decodeURIComponent(parsed.username) : "";
  const startedAt = Date.now();

  return await new Promise<RedisHealthStatus>((resolve) => {
    let settled = false;
    const finish = (result: RedisHealthStatus) => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve(result);
      }
    };

    const socket = isTls
      ? tls.connect({ host, port, timeout: timeoutMs })
      : net.createConnection({ host, port });

    socket.setTimeout(timeoutMs);

    socket.on("connect", () => {
      const commands: string[] = [];
      if (password) {
        if (username) {
          commands.push(
            `*3\r\n$4\r\nAUTH\r\n$${Buffer.byteLength(username)}\r\n${username}\r\n$${Buffer.byteLength(password)}\r\n${password}\r\n`,
          );
        } else {
          commands.push(
            `*2\r\n$4\r\nAUTH\r\n$${Buffer.byteLength(password)}\r\n${password}\r\n`,
          );
        }
      }
      commands.push("*1\r\n$4\r\nPING\r\n");
      socket.write(commands.join(""));
    });

    let buffer = "";
    socket.on("data", (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      if (buffer.includes("+PONG")) {
        finish({ status: "up", latencyMs: Date.now() - startedAt });
      } else if (buffer.startsWith("-")) {
        finish({
          status: "down",
          latencyMs: Date.now() - startedAt,
          error: "Redis rejected PING/AUTH",
        });
      }
    });

    socket.on("timeout", () => {
      finish({
        status: "down",
        latencyMs: Date.now() - startedAt,
        error: "Redis health check timed out",
      });
    });

    socket.on("error", (err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      finish({
        status: "down",
        latencyMs: Date.now() - startedAt,
        error: redactLogString(message),
      });
    });
  });
}

@Injectable()
export class HealthService {
  constructor(
    private readonly config: AppConfigService,
    private readonly prisma: PrismaService,
  ) {}

  getLiveness(): LiveHealthResponse {
    return {
      status: "ok",
      service: this.config.appName,
      environment: this.config.nodeEnv,
      timestamp: new Date().toISOString(),
    };
  }

  async getReadiness(): Promise<{ ok: boolean; payload: ReadinessResponse }> {
    const [database, redis] = await Promise.all([
      this.prisma.checkDatabaseHealth(),
      probeRedisPing(this.config.redisUrl),
    ]);

    const dbReady = database.status === "up";
    const redisReady = redis.status === "up" || redis.status === "unconfigured";
    const ok = dbReady && redisReady;

    return {
      ok,
      payload: {
        status: ok ? "ready" : "degraded",
        service: this.config.appName,
        environment: this.config.nodeEnv,
        timestamp: new Date().toISOString(),
        dependencies: {
          database,
          redis,
        },
      },
    };
  }
}
