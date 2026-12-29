import { createLogger } from "../utils/logger";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";
const logger = createLogger("api");

export class ApiError extends Error {
  readonly status: number | null;
  readonly details?: unknown;

  constructor(message: string, status: number | null = null, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === "string" && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, "");
  }
  return DEFAULT_API_BASE_URL;
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { timeoutMs = 5000, headers, ...init } = options;
  const method = (init.method ?? "GET").toUpperCase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getApiBaseUrl()}${normalizedPath}`;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...headers,
      },
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json().catch(() => null) : null;

    if (!response.ok) {
      const apiError = new ApiError(
        `Request failed with status ${response.status}`,
        response.status,
        payload
      );
      logger.warn("API request failed", {
        method,
        path: normalizedPath,
        status: response.status,
      });
      throw apiError;
    }

    if (!isJson || payload === null) {
      const parseError = new ApiError(
        "Backend returned an unexpected non-JSON response",
        response.status
      );
      logger.error("API returned non-JSON response", {
        method,
        path: normalizedPath,
        status: response.status,
      });
      throw parseError;
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      logger.error("API request timed out", {
        method,
        path: normalizedPath,
        timeoutMs,
      });
      throw new ApiError("Backend request timed out", null);
    }
    logger.error("API network failure", {
      method,
      path: normalizedPath,
    });
    throw new ApiError(
      error instanceof Error ? error.message : "Unable to reach backend",
      null
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}