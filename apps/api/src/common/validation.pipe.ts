import { BadRequestException, ValidationPipe, type ValidationError } from "@nestjs/common";

import type { ApiFieldError } from "./api-error.types";

/**
 * Recursively flattens nested class-validator errors into field-level messages.
 */
export function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = "",
): ApiFieldError[] {
  const result: ApiFieldError[] = [];

  for (const error of errors) {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    const constraints = error.constraints ? Object.values(error.constraints) : [];
    if (constraints.length > 0) {
      result.push({ field, constraints });
    }
    if (error.children && error.children.length > 0) {
      result.push(...flattenValidationErrors(error.children, field));
    }
  }

  return result;
}

/**
 * Global strict DTO ValidationPipe rejecting unknown fields and formatting
 * structured VALIDATION_ERROR payloads.
 */
export function createApiValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: false,
    },
    exceptionFactory: (errors: ValidationError[]) =>
      new BadRequestException({
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: flattenValidationErrors(errors),
      }),
  });
}
