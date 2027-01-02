import type { Context, ErrorHandler, MiddlewareHandler } from "hono";

const REQUEST_ID_HEADER = "x-request-id";
const CF_RAY_HEADER = "cf-ray";
const SLOW_REQUEST_MS = 1000;
const PROD_SAMPLE_RATE = 0.05;
const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

function formatVnTimestamp(nowMs: number): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(nowMs));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")}/${get("month")}/${get("year")} ${get("hour")}:${get("minute")}:${get("second")}`;
}

type LogLevel = "info" | "warn" | "error";

type LogFields = {
  reqId: string;
  cfRay: string | null;
  method: string;
  path: string;
  status: number;
  ms: number;
  errCode?: string;
  errMsg?: string;
};

export type LogSink = (line: string) => void;

export type LoggerOptions = {
  dev?: boolean;
  sampleRate?: number;
  slowThresholdMs?: number;
  now?: () => number;
  random?: () => number;
  sinks?: {
    info?: LogSink;
    warn?: LogSink;
    error?: LogSink;
  };
};

type LoggableEnv = {
  DEV?: string;
};

type RequestMeta = {
  reqId: string;
  cfRay: string | null;
  method: string;
  path: string;
  start: number;
  errorLogged: boolean;
};

function isDevMode(c: Context<{ Bindings: LoggableEnv }>): boolean {
  const dev = c.env?.DEV;
  if (dev !== undefined) return dev === "true" || dev === "1";
  try {
    return new URL(c.req.url).hostname === "localhost";
  } catch {
    return false;
  }
}

function generateRequestId(): string {
  const cryptoApi = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;
  const randomPart =
    cryptoApi?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return randomPart.slice(0, 128);
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, 200);
  if (typeof error === "string") return error.slice(0, 200);
  return "unknown error";
}

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null) {
    const candidate = (error as { code?: unknown }).code;
    if (typeof candidate === "string" && candidate.length > 0)
      return candidate.slice(0, 80);
  }
  return undefined;
}

function shortErrorCodeFromResponse(
  response: Response,
): Promise<string | undefined> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json"))
    return Promise.resolve(undefined);
  return response
    .clone()
    .json()
    .then((body) => {
      if (typeof body !== "object" || body === null) return undefined;
      const candidate =
        (body as { error?: { code?: unknown }; code?: unknown }).error?.code ??
        (body as { code?: unknown }).code;
      return typeof candidate === "string" && candidate.length > 0
        ? candidate.slice(0, 80)
        : undefined;
    })
    .catch(() => undefined);
}

/**
 * Structured JSON request logging.
 * Never logs headers, cookies, tokens, OTP, passwords, or request/response bodies.
 * Register `logger.onError` via `app.onError` so exceptions are logged with their short message.
 */
export function requestLogger(
  options: LoggerOptions = {},
): MiddlewareHandler & { onError: ErrorHandler } {
  const now = options.now ?? Date.now;
  const random = options.random ?? Math.random;
  const slowThresholdMs = options.slowThresholdMs ?? SLOW_REQUEST_MS;
  const sinks = {
    info: options.sinks?.info ?? ((line: string) => console.log(line)),
    warn: options.sinks?.warn ?? ((line: string) => console.warn(line)),
    error: options.sinks?.error ?? ((line: string) => console.error(line)),
  };
  const requests = new WeakMap<Request, RequestMeta>();

  const emit = (level: LogLevel, fields: LogFields) => {
    sinks[level](
      JSON.stringify({ ts: formatVnTimestamp(now()), level, ...fields }),
    );
  };

  const fields = (meta: RequestMeta, status: number): LogFields => ({
    reqId: meta.reqId,
    cfRay: meta.cfRay,
    method: meta.method,
    path: meta.path,
    status,
    ms: now() - meta.start,
  });

  const middleware: MiddlewareHandler = async (c, next) => {
    const dev = options.dev ?? isDevMode(c);
    const sampleRate = options.sampleRate ?? (dev ? 1 : PROD_SAMPLE_RATE);

    const reqId =
      c.req.header(REQUEST_ID_HEADER)?.slice(0, 128) || generateRequestId();
    const cfRay = c.req.header(CF_RAY_HEADER) ?? null;
    c.header(REQUEST_ID_HEADER, reqId);

    const meta: RequestMeta = {
      reqId,
      cfRay,
      method: c.req.method,
      path: c.req.path,
      start: now(),
      errorLogged: false,
    };
    requests.set(c.req.raw, meta);

    await next();

    const response = c.res;
    const status = response.status;
    const base = fields(meta, status);

    if (status >= 500) {
      if (meta.errorLogged) return;
      const errCode = await shortErrorCodeFromResponse(response);
      emit("error", {
        ...base,
        errCode,
        errMsg: errCode ?? "internal server error",
      });
      return;
    }

    if (status >= 400) {
      const errCode = await shortErrorCodeFromResponse(response);
      emit("warn", errCode ? { ...base, errCode } : base);
      return;
    }

    if (base.ms < slowThresholdMs && random() >= sampleRate) return;
    emit("info", base);
  };

  const onError: ErrorHandler = (error, c) => {
    const meta = requests.get(c.req.raw);
    if (meta) {
      meta.errorLogged = true;
      emit("error", {
        ...fields(meta, 500),
        errCode: errorCode(error),
        errMsg: errorMessage(error),
      });
    }
    return c.text("Internal Server Error", 500);
  };

  return Object.assign(middleware, { onError });
}
