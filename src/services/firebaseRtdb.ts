/**
 * GreenPoints Firebase Realtime Database Client Service
 * Live streaming & telemetry engine for physical IoT Smart Dustbins
 * Source: https://campusride-5c828-default-rtdb.firebaseio.com/
 */

export interface FirebaseDustbinTelemetry {
  dustbinDistance: number;
  full: boolean;
  handDistance: number;
  humidity: number;
  moisture: number;
  mqValue: number;
  temperature: number;
}

export interface FirebaseStreamState {
  connected: boolean;
  databaseUrl: string;
  lastUpdated: string;
  telemetry: FirebaseDustbinTelemetry;
  error: string | null;
  mode: 'SSE' | 'POLLING' | 'CONNECTING';
}

const DEFAULT_FIREBASE_URL =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_FIREBASE_RTDB_URL) ||
  'https://campusride-5c828-default-rtdb.firebaseio.com';

class FirebaseRtdbService {
  private databaseUrl: string = DEFAULT_FIREBASE_URL;
  private eventSource: EventSource | null = null;
  private pollTimer: any = null;
  private listeners: Array<(state: FirebaseStreamState) => void> = [];

  private state: FirebaseStreamState = {
    connected: false,
    databaseUrl: DEFAULT_FIREBASE_URL,
    lastUpdated: 'Initializing...',
    telemetry: {
      dustbinDistance: -1.0,
      full: false,
      handDistance: -1.0,
      humidity: 91.7,
      moisture: 0,
      mqValue: 0,
      temperature: 30.1,
    },
    error: null,
    mode: 'CONNECTING',
  };

  constructor() {
    this.startStreaming();
  }

  public getDatabaseUrl(): string {
    return this.databaseUrl;
  }

  public setDatabaseUrl(url: string) {
    if (!url) return;
    this.databaseUrl = url.trim().replace(/\/$/, '');
    this.state.databaseUrl = this.databaseUrl;
    this.restart();
  }

  public getState(): FirebaseStreamState {
    return { ...this.state };
  }

  public subscribe(listener: (state: FirebaseStreamState) => void): () => void {
    this.listeners.push(listener);
    listener({ ...this.state });
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    const clone = { ...this.state };
    this.listeners.forEach((listener) => listener(clone));
  }

  /**
   * Start real-time stream. Attempts Server-Sent Events (SSE) first,
   * falling back to high-speed REST polling.
   */
  public startStreaming() {
    this.stopStreaming();

    // Try EventSource for sub-second reactive push from Firebase RTDB
    try {
      const sseUrl = `${this.databaseUrl}/dustbin.json`;
      this.eventSource = new EventSource(sseUrl);

      this.eventSource.addEventListener('put', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed && parsed.data) {
            this.handleIncomingData(parsed.data, 'SSE');
          }
        } catch (err) {
          console.warn('[Firebase RTDB SSE Parse Error]:', err);
        }
      });

      this.eventSource.addEventListener('patch', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed && parsed.data) {
            this.handleIncomingData({ ...this.state.telemetry, ...parsed.data }, 'SSE');
          }
        } catch (err) {
          console.warn('[Firebase RTDB SSE Patch Error]:', err);
        }
      });

      this.eventSource.onopen = () => {
        this.state.connected = true;
        this.state.error = null;
        this.state.mode = 'SSE';
        this.notify();
      };

      this.eventSource.onerror = () => {
        // EventSource failed (e.g. CORS or network policy on some environments); fallback to REST Polling
        if (this.eventSource) {
          this.eventSource.close();
          this.eventSource = null;
        }
        this.startPollingFallback();
      };
    } catch {
      this.startPollingFallback();
    }

    // Always trigger an immediate initial REST fetch to guarantee fast hydration
    this.forceRefresh();
  }

  private startPollingFallback() {
    if (this.pollTimer) return;
    this.state.mode = 'POLLING';
    this.notify();

    this.pollTimer = setInterval(() => {
      this.forceRefresh();
    }, 3000);
  }

  public async forceRefresh(): Promise<FirebaseDustbinTelemetry | null> {
    try {
      const cleanUrl = `${this.databaseUrl}/dustbin.json`;
      const res = await fetch(cleanUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: FirebaseDustbinTelemetry = await res.json();
      if (data && typeof data === 'object') {
        this.handleIncomingData(data, this.state.mode === 'SSE' ? 'SSE' : 'POLLING');
        return data;
      }
      return null;
    } catch (err: any) {
      this.state.connected = false;
      this.state.error = err.message || 'Failed to fetch Firebase telemetry';
      this.notify();
      return null;
    }
  }

  private handleIncomingData(data: Partial<FirebaseDustbinTelemetry>, mode: 'SSE' | 'POLLING') {
    this.state.telemetry = {
      ...this.state.telemetry,
      ...data,
    };
    this.state.connected = true;
    this.state.error = null;
    this.state.mode = mode;
    this.state.lastUpdated = new Date().toLocaleTimeString();
    this.notify();
  }

  public stopStreaming() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  public restart() {
    this.stopStreaming();
    this.startStreaming();
  }
}

export const firebaseRtdbService = new FirebaseRtdbService();
