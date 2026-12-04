import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Collection, CollectionItem } from "../data/types";
import { seedCollections } from "../data/collections";

export const MAX_COMPARE = 4;
const STORAGE_KEY = "parti:v1";

export type Plan = "free" | "pro-trial";

interface Persisted {
  compare: string[];
  collections: Collection[];
  plan: Plan;
  miroExports: number;
}

export interface LastSaved {
  slug: string;
  collectionId: string;
  previous: Collection[];
}

interface ToastState {
  id: number;
  message: string;
}

interface AppState extends Persisted {
  toggleCompare: (slug: string) => boolean;
  removeCompare: (slug: string) => void;
  setCompare: (slugs: string[]) => void;
  saveToCollection: (slug: string, collectionId: string, tags: string[], note?: string) => void;
  createCollection: (name: string) => string;
  lastSaved: LastSaved | null;
  undoLastSave: () => void;
  dismissLastSaved: () => void;
  startTrial: () => void;
  recordMiroExport: () => number;
  toast: ToastState | null;
  showToast: (message: string) => void;
  resetDemo: () => void;
}

const defaults = (): Persisted => ({
  compare: [],
  collections: seedCollections(),
  plan: "free",
  miroExports: 0,
});

function load(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return { ...defaults(), ...parsed };
  } catch {
    return defaults();
  }
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<Persisted>(load);
  const [lastSaved, setLastSaved] = useState<LastSaved | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  // Latest state, so callbacks can read it synchronously and stay stable.
  const stateRef = useRef(state);

  const setState = useCallback((next: Persisted) => {
    stateRef.current = next;
    setStateRaw(next);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or disabled: keep working in memory */
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const toggleCompare = useCallback(
    (slug: string) => {
      const s = stateRef.current;
      if (s.compare.includes(slug)) {
        setState({ ...s, compare: s.compare.filter((x) => x !== slug) });
        return true;
      }
      if (s.compare.length >= MAX_COMPARE) {
        showToast(`You can compare up to ${MAX_COMPARE} projects at a time.`);
        return false;
      }
      setState({ ...s, compare: [...s.compare, slug] });
      return true;
    },
    [setState, showToast],
  );

  const removeCompare = useCallback(
    (slug: string) => {
      const s = stateRef.current;
      setState({ ...s, compare: s.compare.filter((x) => x !== slug) });
    },
    [setState],
  );

  const setCompare = useCallback(
    (slugs: string[]) => setState({ ...stateRef.current, compare: slugs.slice(0, MAX_COMPARE) }),
    [setState],
  );

  const saveToCollection = useCallback(
    (slug: string, collectionId: string, tags: string[], note?: string) => {
      const s = stateRef.current;
      const collections = s.collections.map((c) => {
        if (c.id !== collectionId) return c;
        const item: CollectionItem = { slug, tags, note: note?.trim() || undefined, savedAt: Date.now() };
        return { ...c, items: [item, ...c.items.filter((i) => i.slug !== slug)] };
      });
      setLastSaved({ slug, collectionId, previous: s.collections });
      setState({ ...s, collections });
    },
    [setState],
  );

  const createCollection = useCallback(
    (name: string) => {
      const base =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "collection";
      const id = `${base}-${Date.now().toString(36)}`;
      const s = stateRef.current;
      setState({ ...s, collections: [...s.collections, { id, name, shortName: name, items: [] }] });
      return id;
    },
    [setState],
  );

  const undoLastSave = useCallback(() => {
    if (lastSaved) setState({ ...stateRef.current, collections: lastSaved.previous });
    setLastSaved(null);
  }, [lastSaved, setState]);

  const dismissLastSaved = useCallback(() => setLastSaved(null), []);

  const startTrial = useCallback(() => setState({ ...stateRef.current, plan: "pro-trial" }), [setState]);

  const recordMiroExport = useCallback(() => {
    const n = stateRef.current.miroExports + 1;
    setState({ ...stateRef.current, miroExports: n });
    return n;
  }, [setState]);

  const resetDemo = useCallback(() => {
    setState(defaults());
    setLastSaved(null);
    showToast("Demo data reset.");
  }, [setState, showToast]);

  const value = useMemo<AppState>(
    () => ({
      ...state,
      toggleCompare,
      removeCompare,
      setCompare,
      saveToCollection,
      createCollection,
      lastSaved,
      undoLastSave,
      dismissLastSaved,
      startTrial,
      recordMiroExport,
      toast,
      showToast,
      resetDemo,
    }),
    [
      state,
      toggleCompare,
      removeCompare,
      setCompare,
      saveToCollection,
      createCollection,
      lastSaved,
      undoLastSave,
      dismissLastSaved,
      startTrial,
      recordMiroExport,
      toast,
      showToast,
      resetDemo,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppStateProvider");
  return ctx;
}
