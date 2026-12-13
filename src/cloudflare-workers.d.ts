// Minimal Cloudflare Workers ambient types — only declares names absent from lib.dom.d.ts
// Full types live in worker-configuration.d.ts (used by tsconfig.worker.json only)

interface Fetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  run<T = unknown>(): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }>
  first<T = unknown>(col?: string): Promise<T | null>
  all<T = unknown>(): Promise<{ results: T[]; success: boolean; meta: Record<string, unknown> }>
}

interface D1Database {
  prepare(query: string): D1PreparedStatement
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<{ results: T[]; success: boolean }[]>
  exec(query: string): Promise<{ count: number; duration: number }>
}

interface R2PutOptions {
  httpMetadata?: { contentType?: string; cacheControl?: string }
  customMetadata?: Record<string, string>
}

interface R2Object {
  key: string
  size: number
  customMetadata?: Record<string, string>
  body: ReadableStream
  arrayBuffer(): Promise<ArrayBuffer>
  text(): Promise<string>
  json<T = unknown>(): Promise<T>
}

interface R2Objects {
  objects: R2Object[]
  truncated: boolean
  cursor?: string
  delimitedPrefixes: string[]
}

interface R2ListOptions {
  limit?: number
  prefix?: string
  cursor?: string
  delimiter?: string
}

interface R2Bucket {
  get(key: string): Promise<R2Object | null>
  put(key: string, value: ReadableStream | ArrayBuffer | string | Blob | null, options?: R2PutOptions): Promise<R2Object>
  delete(keys: string | string[]): Promise<void>
  list(options?: R2ListOptions): Promise<R2Objects>
}
