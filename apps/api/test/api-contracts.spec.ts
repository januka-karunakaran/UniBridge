import { BadRequestException, HttpStatus, type ArgumentsHost } from "@nestjs/common";
import type { ValidationError } from "class-validator";

import { AllExceptionsFilter } from "../src/common/api-error.filter";
import type { ApiErrorEnvelope } from "../src/common/api-error.types";
import {
  buildPaginatedResponse,
  getPaginationOffset,
  PaginationQueryDto,
} from "../src/common/pagination.dto";
import { resolveRequestId } from "../src/common/request-id.middleware";
import { flattenValidationErrors } from "../src/common/validation.pipe";

describe("API Contract Primitives", () => {
  it("resolves valid X-Request-Id headers and generates UUIDs for invalid or missing headers", () => {
    expect(resolveRequestId("req-abc-123456")).toBe("req-abc-123456");

    const generatedFromEmpty = resolveRequestId(undefined);
    expect(generatedFromEmpty).toMatch(/^[0-9a-f-]{36}$/i);

    const generatedFromUnsafe = resolveRequestId("bad\nheader value!");
    expect(generatedFromUnsafe).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("computes pagination offsets and metadata deterministically", () => {
    const query = new PaginationQueryDto();
    expect(query.page).toBe(1);
    expect(query.limit).toBe(20);
    expect(getPaginationOffset({ page: 3, limit: 15 })).toBe(30);

    const page1 = buildPaginatedResponse(["a", "b"], 5, { page: 1, limit: 2 });
    expect(page1.meta).toEqual({
      page: 1,
      limit: 2,
      totalItems: 5,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: false,
    });

    const empty = buildPaginatedResponse([], 0, { page: 1, limit: 20 });
    expect(empty.meta).toEqual({
      page: 1,
      limit: 20,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });

  it("flattens nested class-validator errors", () => {
    const errors: ValidationError[] = [
      {
        property: "profile",
        children: [
          {
            property: "email",
            constraints: { isEmail: "email must be an email" },
          },
        ],
      },
    ];
    expect(flattenValidationErrors(errors)).toEqual([
      { field: "profile.email", constraints: ["email must be an email"] },
    ]);
  });

  it("formats HttpException and redacts unexpected 500 errors in AllExceptionsFilter", () => {
    const filter = new AllExceptionsFilter();
    const jsonPayloads: ApiErrorEnvelope[] = [];
    const statuses: number[] = [];

    const host = {
      switchToHttp: () => ({
        getRequest: () => ({
          requestId: "req-filter-test-1",
          method: "POST",
          originalUrl: "/api/v1/test",
        }),
        getResponse: () => ({
          status: (code: number) => {
            statuses.push(code);
            return {
              json: (body: ApiErrorEnvelope) => {
                jsonPayloads.push(body);
              },
            };
          },
        }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(
      new BadRequestException({
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: [{ field: "title", constraints: ["title should not be empty"] }],
      }),
      host,
    );
    expect(statuses[0]).toBe(HttpStatus.BAD_REQUEST);
    expect(jsonPayloads[0]?.error.code).toBe("VALIDATION_ERROR");
    expect(jsonPayloads[0]?.error.requestId).toBe("req-filter-test-1");
    expect(jsonPayloads[0]?.error.details).toHaveLength(1);

    filter.catch(new Error("Internal SQL password=leak_value"), host);
    expect(statuses[1]).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(jsonPayloads[1]?.error.code).toBe("INTERNAL_ERROR");
    expect(jsonPayloads[1]?.error.message).toBe(
      "An unexpected internal error occurred",
    );
    expect(JSON.stringify(jsonPayloads[1])).not.toContain("leak_value");
  });
});
