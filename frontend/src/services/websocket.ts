import { createLogger } from "../utils/logger";

export type WsConnectionState =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

export interface WsServerMessage {
  type: "welcome" | "echo" | "raw";
  message: string;
  timestamp: string;
}

export interface LectureWebSocketCallbacks {
  onStateChange: (state: WsConnectionState, detail?: string) => void;
  onMessage: (message: WsServerMessage) => void;
}

const DEFAULT_WS_URL = "ws://127.0.0.1:8000/ws";
const logger = createLogger("ws");

export function getWebSocketUrl(): string {
  const configured = import.meta.env.VITE_WS_URL;
  if (typeof configured === "string" && configured.trim().length > 0) {
    return configured.trim();
  }
  return DEFAULT_WS_URL;
}

function parseServerMessage(rawData: unknown): WsServerMessage {
  const now = new Date().toISOString();

  if (typeof rawData === "string") {
    try {
      const parsed: unknown = JSON.parse(rawData);
      if (typeof parsed === "object" && parsed !== null) {
        const record = parsed as Record<string, unknown>;
        const message =
          typeof record.message === "string" ? record.message : rawData;
        const timestamp =
          typeof record.timestamp === "string" ? record.timestamp : now;

        if (record.type === "welcome" || record.type === "echo") {
          return { type: record.type, message, timestamp };
        }
        return { type: "raw", message, timestamp };
      }
    } catch {
      logger.warn("Received non-JSON WebSocket text frame");
    }
    return { type: "raw", message: rawData, timestamp: now };
  }

  logger.warn("Received non-text WebSocket frame");
  return {
    type: "raw",
    message: "Received non-text WebSocket frame",
    timestamp: now,
  };
}

export class LectureWebSocketClient {
  private socket: WebSocket | null = null;
  private manualClose = false;
  private readonly url: string;
  private readonly callbacks: LectureWebSocketCallbacks;

  constructor(callbacks: LectureWebSocketCallbacks, url = getWebSocketUrl()) {
    this.callbacks = callbacks;
    this.url = url;
  }

  get isOpen(): boolean {
    return this.socket !== null && this.socket.readyState === WebSocket.OPEN;
  }

  connect(): void {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.manualClose = false;
    logger.info("Connecting to WebSocket", { url: this.url });
    this.callbacks.onStateChange("connecting", `Connecting to ${this.url}...`);

    const ws = new WebSocket(this.url);
    this.socket = ws;

    ws.onopen = () => {
      if (this.socket !== ws) return;
      logger.info("WebSocket connected", { url: this.url });
      this.callbacks.onStateChange("connected", `Connected to ${this.url}`);
    };

    ws.onmessage = (event: MessageEvent) => {
      if (this.socket !== ws) return;
      this.callbacks.onMessage(parseServerMessage(event.data));
    };

    ws.onerror = () => {
      if (this.socket !== ws) return;
      logger.error("WebSocket transport error", { url: this.url });
      this.callbacks.onStateChange(
        "error",
        "WebSocket error occurred. Check that the backend is running."
      );
    };

    ws.onclose = (event: CloseEvent) => {
      if (this.socket !== ws) return;
      this.socket = null;

      if (this.manualClose) {
        logger.info("WebSocket disconnected by user", { code: event.code });
        this.callbacks.onStateChange("disconnected", "Disconnected by user");
      } else {
        const reason = event.reason ? ` (${event.reason})` : "";
        logger.warn("WebSocket closed unexpectedly", {
          code: event.code,
          wasClean: event.wasClean,
        });
        this.callbacks.onStateChange(
          "disconnected",
          `Connection closed (code ${event.code})${reason}`
        );
      }
    };
  }

  sendText(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed || !this.isOpen || !this.socket) {
      logger.warn("Skipped sending WebSocket message because socket is not open");
      return false;
    }
    this.socket.send(trimmed);
    return true;
  }

  disconnect(): void {
    this.manualClose = true;
    if (!this.socket) {
      this.callbacks.onStateChange("disconnected", "Disconnected");
      return;
    }
    const current = this.socket;
    this.socket = null;
    if (
      current.readyState === WebSocket.OPEN ||
      current.readyState === WebSocket.CONNECTING
    ) {
      current.close(1000, "Client closed connection");
    }
  }
}