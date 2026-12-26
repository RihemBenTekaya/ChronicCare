import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../utils/helpers';

// Runs an API call and exposes { data, loading, error, reload }.
// fetcher: () => axios promise. deps: when they change the call runs again (like useEffect deps).
// reload() refreshes the data silently (no loader flash), handy after a POST/PUT/DELETE.
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const silent = useRef(false);

  const reload = useCallback(() => {
    silent.current = true;
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false; // avoids setting state on an unmounted component / outdated request
    const isSilent = silent.current;
    silent.current = false;
    if (!isSilent) setLoading(true);
    setError('');

    fetcher()
      .then((res) => !cancelled && setData(res.data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, ...deps]);

  return { data, loading, error, reload };
}
