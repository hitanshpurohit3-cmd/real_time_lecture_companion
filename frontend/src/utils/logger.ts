export type LogLevel = "info" | "warn" | "error";

export interface LogContext {
  [key: string]: string | number | boolean | null | undefined;
}

const SENSITIVE_KEY_PATTERN = /(token|secret|password|authorization|cookie)/i;

function sanitizeContext(context?: LogContext): LogContext | undefined {
  if (!context) return undefined;

  const safe: LogContext = {};
  for (const [key, value] of Object.entries(context)) {
    safe[key] = SENSITIVE_KEY_PATTERN.test(key) ? "[REDACTED]" : value;
  }
  return safe;
}

function writeLog(
  level: LogLevel,
  scope: string,
  message: string,
  context?: LogContext
): void {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}] [${scope}]`;
  const safeContext = sanitizeContext(context);

  const writer =
    level === "error"
      ? console.error
      : level === "warn"
        ? console.warn
        : console.info;

  if (safeContext && Object.keys(safeContext).length > 0) {
    writer(`${prefix} ${message}`, safeContext);
  } else {
    writer(`${prefix} ${message}`);
  }
}

export function createLogger(scope: string) {
  return {
    info: (message: string, context?: LogContext) =>
      writeLog("info", scope, message, context),
    warn: (message: string, context?: LogContext) =>
      writeLog("warn", scope, message, context),
    error: (message: string, context?: LogContext) =>
      writeLog("error", scope, message, context),
  };
}