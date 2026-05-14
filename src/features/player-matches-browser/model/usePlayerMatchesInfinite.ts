import { useCallback, useEffect, useRef, useState } from "react";

import { fetchPlayerMatches } from "@/shared/api/stratz/request";
import type { StratzPlayerRecentMatch } from "@/shared/api/stratz/types";

import { MATCHES_PAGE_DEFAULT_TAKE } from "../config";
import { buildDefaultPlayerMatchesRequest } from "../lib/build-matches-request";

export function usePlayerMatchesInfinite(
  steamAccountId: number | null,
  token: string,
) {
  const [rows, setRows] = useState<readonly StratzPlayerRecentMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const loadFirstPage = useCallback(async () => {
    if (steamAccountId === null || !token.trim()) {
      setRows([]);
      setHasMore(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const request = buildDefaultPlayerMatchesRequest(0);
      const batch = await fetchPlayerMatches(steamAccountId, token, request);
      setRows(batch);
      setHasMore(batch.length >= MATCHES_PAGE_DEFAULT_TAKE);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
      setRows([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [steamAccountId, token]);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  const loadMore = useCallback(async () => {
    if (steamAccountId === null || !token.trim() || !hasMore) {
      return;
    }
    if (loading || loadingMore) {
      return;
    }
    if (rowsRef.current.length === 0) {
      return;
    }

    setLoadingMore(true);
    setError(null);
    try {
      const skip = rowsRef.current.length;
      const request = buildDefaultPlayerMatchesRequest(skip);
      const batch = await fetchPlayerMatches(steamAccountId, token, request);
      if (batch.length === 0) {
        setHasMore(false);
        return;
      }

      setRows((prev) => {
        const seen = new Set(prev.map((m) => String(m.id)));
        const next = [...prev];
        for (const m of batch) {
          const id = String(m.id);
          if (!seen.has(id)) {
            seen.add(id);
            next.push(m);
          }
        }
        return next;
      });
      setHasMore(batch.length >= MATCHES_PAGE_DEFAULT_TAKE);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
    } finally {
      setLoadingMore(false);
    }
  }, [steamAccountId, token, hasMore, loading, loadingMore]);

  return {
    rows,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    reload: loadFirstPage,
  };
}
