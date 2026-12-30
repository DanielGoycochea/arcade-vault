// Sesión y puntajes mock en localStorage (solo cliente).
// Mismas claves que el prototipo: "av_user" y "av_scores".

export type SessionUser = { name: string };
export type SavedScore = {
  game: string;
  score: number;
  name: string;
  at: number;
};

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";

// --- Store externo para useSyncExternalStore -------------------------------

const listeners = new Set<() => void>();

// Cache para que getUserSnapshot devuelva una referencia estable
// mientras el valor crudo de localStorage no cambie.
let cachedRaw: string | null | undefined;
let cachedUser: SessionUser | null = null;

function parseUser(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as { name?: unknown }).name === "string"
    ) {
      return { name: (parsed as { name: string }).name };
    }
  } catch {
    // JSON corrupto → invitado
  }
  return null;
}

function readRawUser(): string | null {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null; // localStorage bloqueado
  }
}

export function getUserSnapshot(): SessionUser | null {
  const raw = readRawUser();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedUser = parseUser(raw);
  }
  return cachedUser;
}

export function getServerUserSnapshot(): SessionUser | null {
  return null;
}

export function subscribeUser(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === USER_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function notify() {
  listeners.forEach((l) => l());
}

// --- Escrituras -------------------------------------------------------------

/** Guarda la sesión (o la limpia con null → invitado). */
export function writeUser(user: SessionUser | null): void {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch {
    // localStorage bloqueado: la app sigue como invitado
  }
  notify();
}

/** Agrega un puntaje a av_scores. `at` se asigna aquí. */
export function appendScore(entry: Omit<SavedScore, "at">): void {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
    const all: SavedScore[] = Array.isArray(parsed) ? parsed : [];
    all.push({ ...entry, at: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    // ignorar errores de almacenamiento
  }
}
