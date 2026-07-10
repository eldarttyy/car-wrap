"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "wrapline-retail-picks";

interface RetailPicksValue {
  ids: string[];
  count: number;
  isPicked: (id: string) => boolean;
  togglePick: (id: string) => void;
  removePick: (id: string) => void;
  clearPicks: () => void;
  isOpen: boolean;
  openPicks: () => void;
  closePicks: () => void;
}

const RetailPicksContext = createContext<RetailPicksValue | null>(null);

/**
 * Cart behavior: an on-site shortlist rather than a merged cart — items here
 * link out to each retailer's site, where checkout actually completes.
 */
export function RetailPicksProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setIds(parsed.filter((id): id is string => typeof id === "string"));
        }
      }
    } catch {
      // Corrupt storage — start fresh.
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids, mounted]);

  const isPicked = useCallback((id: string) => ids.includes(id), [ids]);

  const togglePick = useCallback((id: string) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const removePick = useCallback((id: string) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const clearPicks = useCallback(() => setIds([]), []);
  const openPicks = useCallback(() => setIsOpen(true), []);
  const closePicks = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({
      ids,
      count: ids.length,
      isPicked,
      togglePick,
      removePick,
      clearPicks,
      isOpen,
      openPicks,
      closePicks,
    }),
    [ids, isPicked, togglePick, removePick, clearPicks, isOpen, openPicks, closePicks],
  );

  return <RetailPicksContext.Provider value={value}>{children}</RetailPicksContext.Provider>;
}

export function useRetailPicks(): RetailPicksValue {
  const ctx = useContext(RetailPicksContext);
  if (!ctx) throw new Error("useRetailPicks must be used within a RetailPicksProvider");
  return ctx;
}
