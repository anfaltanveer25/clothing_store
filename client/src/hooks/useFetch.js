import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function useFetch(path) {
  const [result, setResult] = useState({ path: null, key: null, data: null, error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false; // avoids updating state if the path changed meanwhile

    api.get(path)
      .then((data) => {
        if (!ignore) setResult({ path, key: reloadKey, data, error: '' });
      })
      .catch((err) => {
        if (!ignore) setResult({ path, key: reloadKey, data: null, error: err.message });
      });

    return () => { ignore = true; };
  }, [path, reloadKey]);

  // Still loading while the stored result belongs to an older path or reload
  const loading = result.path !== path || result.key !== reloadKey;

  return {
    data: result.data,
    loading,
    error: loading ? '' : result.error,
    reload: () => setReloadKey((k) => k + 1),
  };
}