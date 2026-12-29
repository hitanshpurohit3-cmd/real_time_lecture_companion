import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  LectureWebSocketClient,
  type WsConnectionState,
  type WsServerMessage,
} from "../services/websocket";

interface LogEntry {
  id: number;
  direction: "outgoing" | "welcome" | "echo" | "system";
  text: string;
  timestamp: string;
}

const STATE_STYLES: Record<
  WsConnectionState,
  { label: string; dot: string; badge: string }
> = {
  connecting: {
    label: "Connecting",
    dot: "bg-amber-500 animate-pulse",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  connected: {
    label: "Connected",
    dot: "bg-emerald-500",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  disconnected: {
    label: "Disconnected",
    dot: "bg-slate-400",
    badge: "border-slate-200 bg-slate-100 text-slate-700",
  },
  error: {
    label: "Error",
    dot: "bg-rose-500",
    badge: "border-rose-200 bg-rose-50 text-rose-800",
  },
};

export function WebSocketTester() {
  const [status, setStatus] = useState<WsConnectionState>("disconnected");
  const [detail, setDetail] = useState<string>("Idle");
  const [draft, setDraft] = useState<string>("");
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const clientRef = useRef<LectureWebSocketClient | null>(null);
  const nextIdRef = useRef<number>(1);

  const appendLog = (
    direction: LogEntry["direction"],
    text: string,
    timestamp = new Date().toISOString()
  ) => {
    const id = nextIdRef.current++;
    setLogs((prev) => [...prev, { id, direction, text, timestamp }]);
  };

  useEffect(() => {
    const client = new LectureWebSocketClient({
      onStateChange: (nextState, nextDetail) => {
        setStatus(nextState);
        if (nextDetail) {
          setDetail(nextDetail);
          appendLog("system", nextDetail);
        }
      },
      onMessage: (msg: WsServerMessage) => {
        if (msg.type === "welcome") {
          appendLog("welcome", msg.message, msg.timestamp);
        } else {
          appendLog("echo", msg.message, msg.timestamp);
        }
      },
    });

    clientRef.current = client;
    client.connect();

    return () => {
      client.disconnect();
      clientRef.current = null;
    };
  }, []);

  const handleSend = (event: FormEvent) => {
    event.preventDefault();
    if (status !== "connected" || !clientRef.current) return;

    const trimmed = draft.trim();
    if (!trimmed) return;

    const sent = clientRef.current.sendText(trimmed);
    if (sent) {
      appendLog("outgoing", trimmed);
      setDraft("");
    }
  };

  const badge = STATE_STYLES[status];
  const isConnected = status === "connected";

  return (
    <section
      aria-label="WebSocket connection tester"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            WebSocket Connection Tester
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
        </div>

        <div className="flex items-center gap-2">
          <span
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge.badge}`}
          >
            <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
            {badge.label}
          </span>

          {isConnected || status === "connecting" ? (
            <button
              type="button"
              onClick={() => clientRef.current?.disconnect()}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={() => clientRef.current?.connect()}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              Connect
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSend} className="mt-4 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!isConnected}
          placeholder={
            isConnected
              ? "Type a test message to echo..."
              : "Connect to send a test message"
          }
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!isConnected || draft.trim().length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>

      <div className="mt-4 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
        {logs.length === 0 ? (
          <p className="text-xs text-slate-500">No WebSocket messages yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {logs.map((entry) => {
              const labelMap: Record<LogEntry["direction"], string> = {
                outgoing: "You",
                welcome: "Server (welcome)",
                echo: "Server (echo)",
                system: "System",
              };
              const styleMap: Record<LogEntry["direction"], string> = {
                outgoing: "bg-indigo-50 text-indigo-900 border-indigo-200",
                welcome: "bg-emerald-50 text-emerald-900 border-emerald-200",
                echo: "bg-white text-slate-800 border-slate-200",
                system: "bg-slate-100 text-slate-600 border-slate-200 text-xs",
              };

              return (
                <li
                  key={entry.id}
                  className={`rounded-md border px-3 py-2 ${styleMap[entry.direction]}`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] opacity-75">
                    <span className="font-semibold">
                      {labelMap[entry.direction]}
                    </span>
                    <span>
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="mt-0.5 break-words">{entry.text}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}