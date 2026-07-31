import { loadStoredValue, saveStoredValue } from './live-storage';

export type LiveEventStatus = 'success' | 'error' | 'info';

export interface LiveEvent {
  id: string;
  type:
    | 'otp-request'
    | 'otp-verify'
    | 'auth-login'
    | 'auth-error'
    | 'analysis-success'
    | 'analysis-error'
    | 'backend-status'
    | 'compare-result'
    | 'track-product'
    | 'wishlist-update';
  status: LiveEventStatus;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface LiveAnalysisSnapshot {
  productName: string;
  userEmail?: string;
  totalFound: number;
  bestProductTitle?: string;
  timestamp: string;
  raw: Record<string, unknown>;
}

export interface LiveBackendStatus {
  status: 'checking' | 'online' | 'offline';
  message: string;
  apiUrl: string;
  checkedAt: string;
}

export interface LiveResultsState {
  events: LiveEvent[];
  lastAnalysis: LiveAnalysisSnapshot | null;
  currentUser: { userId?: string; email?: string } | null;
  backend: LiveBackendStatus | null;
}

type Listener = (state: LiveResultsState) => void;

const listeners = new Set<Listener>();
const MAX_EVENTS = 40;
const STORAGE_KEY = 'smartshop:live-results:v1';

let hydrated = false;
let hydrationPromise: Promise<void> | null = null;

const state: LiveResultsState = {
  events: [],
  lastAnalysis: null,
  currentUser: null,
  backend: null,
};

const cloneState = (): LiveResultsState => ({
  events: [...state.events],
  lastAnalysis: state.lastAnalysis ? { ...state.lastAnalysis } : null,
  currentUser: state.currentUser ? { ...state.currentUser } : null,
  backend: state.backend ? { ...state.backend } : null,
});

const notify = () => {
  const snapshot = cloneState();
  listeners.forEach((listener) => listener(snapshot));
};

const persistState = () => {
  const payload = JSON.stringify({
    events: state.events,
    lastAnalysis: state.lastAnalysis,
    currentUser: state.currentUser,
    backend: state.backend,
  });

  void saveStoredValue(STORAGE_KEY, payload).catch(() => {
    // Ignore persistence failures to keep app interactions non-blocking.
  });
};

const pushEvent = (event: Omit<LiveEvent, 'id' | 'timestamp'>) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const payload: LiveEvent = {
    id,
    timestamp: new Date().toISOString(),
    ...event,
  };
  state.events = [payload, ...state.events].slice(0, MAX_EVENTS);
};

const parseHydratedState = (raw: string): Partial<LiveResultsState> | null => {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const hydrateLiveResults = async () => {
  if (hydrated) {
    return;
  }

  if (hydrationPromise) {
    return hydrationPromise;
  }

  hydrationPromise = (async () => {
    try {
      const raw = await loadStoredValue(STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed = parseHydratedState(raw);
      if (!parsed) {
        return;
      }

      if (state.events.length === 0 && Array.isArray(parsed.events)) {
        state.events = parsed.events.slice(0, MAX_EVENTS) as LiveEvent[];
      }

      if (!state.lastAnalysis) {
        state.lastAnalysis = (parsed.lastAnalysis ?? null) as LiveAnalysisSnapshot | null;
      }
      if (!state.currentUser) {
        state.currentUser = (parsed.currentUser ?? null) as { userId?: string; email?: string } | null;
      }
      if (!state.backend) {
        state.backend = (parsed.backend ?? null) as LiveBackendStatus | null;
      }
    } catch {
      // Ignore hydration failures and continue with in-memory defaults.
    } finally {
      hydrated = true;
      hydrationPromise = null;
      notify();
    }
  })();

  return hydrationPromise;
};

export const subscribeLiveResults = (listener: Listener) => {
  listeners.add(listener);
  listener(cloneState());
  void hydrateLiveResults();
  return () => {
    listeners.delete(listener);
  };
};

export const getLiveResultsState = (): LiveResultsState => cloneState();

export const addLiveEvent = (event: Omit<LiveEvent, 'id' | 'timestamp'>) => {
  pushEvent(event);
  persistState();
  notify();
};

export const setLiveAnalysis = (snapshot: Omit<LiveAnalysisSnapshot, 'timestamp'>) => {
  state.lastAnalysis = {
    ...snapshot,
    timestamp: new Date().toISOString(),
  };
  pushEvent({
    type: 'analysis-success',
    status: 'success',
    message: `Analysis completed for ${snapshot.productName}`,
    metadata: {
      totalFound: snapshot.totalFound,
      bestProductTitle: snapshot.bestProductTitle,
    },
  });
  persistState();
  notify();
};

export const setLiveAuthUser = (user: { userId?: string; email?: string } | null) => {
  state.currentUser = user;
  if (user?.email) {
    pushEvent({
      type: 'auth-login',
      status: 'success',
      message: `User logged in: ${user.email}`,
    });
  }
  persistState();
  notify();
};

export const setLiveBackendStatus = (
  status: LiveBackendStatus['status'],
  message: string,
  apiUrl: string
) => {
  state.backend = {
    status,
    message,
    apiUrl,
    checkedAt: new Date().toISOString(),
  };
  pushEvent({
    type: 'backend-status',
    status: status === 'online' ? 'success' : status === 'offline' ? 'error' : 'info',
    message: `Backend ${status}: ${message}`,
    metadata: { apiUrl },
  });
  persistState();
  notify();
};

export const clearLiveResults = () => {
  state.events = [];
  state.lastAnalysis = null;
  persistState();
  notify();
};
