import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../utils/format';

/** Loads data via `fetcher`, re-running when `deps` change. Shows an error toast unless silent. */
export default function useFetch(fetcher, deps = [], { silent = false, enabled = true } = {}) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;
  const seq = useRef(0);

  const reload = useCallback(async (quiet = false) => {
    const id = ++seq.current;
    if (!quiet) setLoading(true);
    setError(null);
    try {
      const d = await fetchRef.current();
      if (id === seq.current) setData(d);
    } catch (e) {
      if (id === seq.current) {
        setError(e);
        if (!silent) toast.error(errorMessage(e));
      }
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [silent, toast]);

  useEffect(() => {
    if (enabled) reload(); else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return { data, setData, loading, error, reload };
}
