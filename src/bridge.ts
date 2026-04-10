import { randomUUID } from "crypto";
import type { WebSocketBridge, BridgeResponse } from "./ws-server.js";

interface PendingRequest {
  resolve: (data: unknown) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_TIMEOUT = 30_000; // 30s — matches midi-qol workflow timeout

export class CommandBridge {
  private pending = new Map<string, PendingRequest>();
  private timeout: number;
  private ws: WebSocketBridge;

  constructor(ws: WebSocketBridge, timeout = DEFAULT_TIMEOUT) {
    this.ws = ws;
    this.timeout = timeout;

    // Wire up response handling
    this.ws.onResponse((response: BridgeResponse) => {
      this.handleResponse(response);
    });
  }

  async execute(type: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.ws.isConnected()) {
      throw new Error(
        "Foundry VTT is not connected. Open Foundry in a browser and ensure the API Bridge module is active and pointing at this server."
      );
    }

    const id = randomUUID();

    return new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Command '${type}' timed out after ${this.timeout}ms`));
      }, this.timeout);

      this.pending.set(id, { resolve, reject, timer });
      this.ws.send({ id, type, params });
    });
  }

  private handleResponse(response: BridgeResponse): void {
    const pending = this.pending.get(response.id);
    if (!pending) return;

    clearTimeout(pending.timer);
    this.pending.delete(response.id);

    if (response.success) {
      pending.resolve(response.data);
    } else {
      pending.reject(new Error(response.error ?? "Unknown error from Foundry"));
    }
  }

  rejectAll(reason: string): void {
    for (const [id, pending] of this.pending) {
      clearTimeout(pending.timer);
      pending.reject(new Error(reason));
    }
    this.pending.clear();
  }
}
