export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

/** A request as seen by the transport layer (real fetch or dev mock). */
export type TransportRequest = {
  method: HttpMethod;
  url: string;
  path: string;
  headers: Record<string, string>;
  body?: string;
  signal: AbortSignal;
};

export type TransportResponse = {
  status: number;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
};

export type Transport = (request: TransportRequest) => Promise<TransportResponse>;

/**
 * RFC 7807 problem details, as produced by ASP.NET Core
 * (`ProblemDetails` / `ValidationProblemDetails`).
 */
export type ProblemDetails = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  traceId?: string;
  /** Machine-readable error code, e.g. "auth.invalid_credentials". */
  code?: string;
  errors?: Record<string, string[]>;
};

/** Standard paged list envelope returned by list endpoints. */
export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
};
