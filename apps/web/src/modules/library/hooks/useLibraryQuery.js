import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

const TAB_FRESH_MS = 30_000;

export default function useLibraryQuery(loader, dependencies = []) {
  const tab = useOutletContext();
  // Filtered searches and secondary requests must not overwrite the default tab.
  const entry = tab?.load === loader ? tab : null;
  const [data, setData] = useState(() => entry?.data ?? null);
  const [error, setError] = useState(() => entry?.error || '');
  const [loading, setLoading] = useState(!data && !error);
  const revision = useRef(0);
  const reload = useCallback(async () => {
    const id = ++revision.current;
    if (!entry?.data) setLoading(true);
    try {
      const result = await loader();
      if (id !== revision.current) return;
      if (entry) Object.assign(entry, { data: result, error: '', updatedAt: Date.now() });
      setData(result);
      setError('');
    } catch (requestError) {
      if (id === revision.current) setError(requestError.message || '加载失败');
    } finally {
      if (id === revision.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, ...dependencies]);
  useEffect(() => {
    if (entry?.data || entry?.error) {
      setData(entry.data ?? null);
      setError(entry.error || '');
      setLoading(false);
      if (entry.data && Date.now() - entry.updatedAt > TAB_FRESH_MS) reload();
    } else {
      reload();
    }
    return () => { revision.current += 1; };
  }, [entry, reload]);
  return { data, error, loading, reload, setData };
}
