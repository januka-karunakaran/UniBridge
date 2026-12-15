import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/**
 * Bounded pagination query parameters enforced across list endpoints.
 */
export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = DEFAULT_PAGE;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_LIMIT)
  limit: number = DEFAULT_LIMIT;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * Computes zero-based SQL/Prisma offset from bounded page and limit values.
 */
export function getPaginationOffset(query: Pick<PaginationQueryDto, "page" | "limit">): number {
  return (query.page - 1) * query.limit;
}

/**
 * Constructs a deterministic paginated API response envelope.
 */
export function buildPaginatedResponse<T>(
  items: T[],
  totalItems: number,
  query: Pick<PaginationQueryDto, "page" | "limit">,
): PaginatedResponse<T> {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);
  return {
    items,
    meta: {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1 && totalPages > 0,
    },
  };
}
