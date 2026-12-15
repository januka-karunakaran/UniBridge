import { Global, Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";

import { HttpLoggingInterceptor } from "./http-logging.interceptor";
import { StructuredLoggerService } from "./redacted-logger";

/**
 * Global structured logging module providing redacted JSON logging and
 * request correlation interceptor.
 */
@Global()
@Module({
  providers: [
    StructuredLoggerService,
    HttpLoggingInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpLoggingInterceptor,
    },
  ],
  exports: [StructuredLoggerService, HttpLoggingInterceptor],
})
export class LoggingModule {}
