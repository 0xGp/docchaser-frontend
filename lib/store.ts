import { createSeedState, STORAGE_KEY } from "./seed";
import type { AppState } from "./types";

type Listener = () => void;

const serverSnapshot: AppState = createSeedState();
let memory: AppState = serverSnapshot;
let hydrated = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
}

export function getAppState(): AppState {
  return memory;
}

export function getServerAppState(): AppState {
  return serverSnapshot;
}

export function getHydrated(): boolean {
  return hydrated;
}

export function getServerHydrated(): boolean {
  return false;
}

export function subscribeAppState(listener: Listener): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined" && !hydrated) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed?.firm && Array.isArray(parsed.clients)) {
          memory = parsed;
        }
      }
    } catch {
      memory = createSeedState();
    }
    hydrated = true;
    queueMicrotask(emit);
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as AppState;
      if (parsed?.firm && Array.isArray(parsed.clients)) {
        memory = parsed;
        emit();
      }
    } catch {
      // Ignore malformed updates from another tab.
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setAppState(updater: (current: AppState) => AppState) {
  memory = updater(memory);
  persist();
  emit();
}

export function replaceAppState(next: AppState) {
  memory = next;
  persist();
  emit();
}
