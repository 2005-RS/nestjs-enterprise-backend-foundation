export interface OffsetPaginationQuery {
  page: number;
  limit: number;
}

export interface OffsetPaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResult<TItem> {
  items: TItem[];
  meta: OffsetPaginationMeta;
}

export function buildOffsetPaginationMeta(
  query: OffsetPaginationQuery,
  totalItems: number,
): OffsetPaginationMeta {
  const totalPages =
    totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);

  return {
    page: query.page,
    limit: query.limit,
    totalItems,
    totalPages,
    hasNextPage: totalPages > 0 && query.page < totalPages,
    hasPreviousPage: query.page > 1 && totalItems > 0,
  };
}
