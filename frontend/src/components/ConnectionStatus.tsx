import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../services/api";
import { checkHealth, type HealthResponse } from "../services/health";
import { createLogger } from "../utils/logger";
import { ErrorAlert } from "./ErrorAlert";

type ConnectionState = "checking" | "connected" | "disconnected";
const logger = createLogger("ConnectionStatus");

export function ConnectionStatus() {
  const [state, setState] = useState<ConnectionState>("checking");
  const [details, setDetails] = useState<string>("Checking backend...");
  const [showErrorAlert, setShowErrorAlert] = useState<boolean>(false);

  const runCheck = useCallback(async (isCancelled?: () => boolean) => {
    setState("checking");
    setDetails("Checking /health...");

    try {
      const data: HealthResponse = await checkHealth();
      if (isCancelled?.()) return;

      if (data.status === "healthy") {
        setState("connected");
        setDetails(`${data.application} (${data.status})`);
        setShowErrorAlert(false);
      } else {
        const message = `Unexpected status: ${data.status}`;
        logger.warn("Health check returned unexpected status", {
          status: data.status,
        });
        setState("disconnected");
        setDetails(message);
        setShowErrorAlert(true);
      }
    } catch (error) {
      if (isCancelled?.()) return;

      setState("disconnected");
      setShowErrorAlert(true);

      if (error instanceof ApiError) {
        const message = error.status
          ? `${error.message} (${error.status})`
          : error.message;
        logger.error("Health check failed", { status: error.status ?? "none" });
        setDetails(message);
      } else {
        logger.error("Health check failed with unknown error");
        setDetails("Backend unreachable");
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void runCheck(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [runCheck]);

  const badgeStyles: Record<
    ConnectionState,
    { dot: string; pill: string; label: string }
  > = {
    checking: {
      dot: "bg-amber-500 animate-pulse",
      pill: "border-amber-200 bg-amber-50 text-amber-800",
      label: "Checking",
    },
    connected: {
      dot: "bg-emerald-500",
      pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
      label: "Connected",
    },
    disconnected: {
      dot: "bg-rose-500",
      pill: "border-rose-200 bg-rose-50 text-rose-800",
      label: "Disconnected",
    },
  };

  const current = badgeStyles[state];

  return (
    <div className="relative flex items-center gap-2">
      <div
        className="flex items-center gap-2"
        role="status"
        aria-live="polite"
      >
        <span
          title={details}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${current.pill}`}
        >
          <span className={`h-2 w-2 rounded-full ${current.dot}`} />
          <span>{current.label}</span>
        </span>

        <button
          type="button"
          onClick={() => void runCheck()}
          disabled={state === "checking"}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Check
        </button>
      </div>

      {state === "disconnected" && showErrorAlert && (
        <div className="fixed right-4 top-20 z-50 w-80 max-w-[calc(100vw-2rem)] shadow-lg">
          <ErrorAlert
            title="Backend unavailable"
            message={details}
            onRetry={() => void runCheck()}
            onDismiss={() => setShowErrorAlert(false)}
          />
        </div>
      )}
    </div>
  );
}