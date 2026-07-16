import { useEffect } from 'react';
import { API, apiFetch } from '../api.js';

export function useStats(dispatch, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    function fetchStats() {
      apiFetch(API + '/api/logs/stats')
        .then(r => (r.ok ? r.json() : null))
        .then(s => { if (s) dispatch({ type: 'SET_STATS', payload: s }); })
        .catch(() => {});
    }

    fetchStats();
    const id = setInterval(fetchStats, 30000);
    return () => clearInterval(id);
  }, [dispatch, enabled]);
}
