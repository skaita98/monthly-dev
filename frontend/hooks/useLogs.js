'use client';

import { useState, useEffect, useCallback } from 'react';
import { logsApi } from '../lib/api';

function readCache(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeCache(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function useLogs(date) {
  const [log, setLogState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Expose setLog so dashboard can do optimistic updates
  const setLog = useCallback((val) => {
    setLogState(val);
    if (date && val) writeCache(`log_${date}`, val);
  }, [date]);

  useEffect(() => {
    if (!date) return;

    // Show cached data immediately — hides the spinner on repeat visits
    const cached = readCache(`log_${date}`);
    if (cached) {
      setLogState(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    // Always fetch fresh data in the background
    logsApi.getLog(date)
      .then(data => {
        setLogState(data.log);
        writeCache(`log_${date}`, data.log);
      })
      .catch(err => {
        if (!cached) setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [date]);

  const updateLog = useCallback(async (updates) => {
    try {
      const data = await logsApi.updateLog(date, updates);
      setLogState(data.log);
      writeCache(`log_${date}`, data.log);
      return data.log;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [date]);

  return { log, setLog, loading, error, updateLog };
}

export function useMonthLogs(year, month) {
  const cacheKey = `monthLogs_${year}_${month}`;
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!year || !month) return;

    // Show cached data immediately
    const cached = readCache(cacheKey);
    if (cached) {
      setLogs(cached);
      setLoading(false);
    }

    // Refresh in background
    logsApi.getMonthLogs(year, month)
      .then(data => {
        const fresh = data.logs || [];
        setLogs(fresh);
        writeCache(cacheKey, fresh);
      })
      .catch(err => {
        if (!cached) setError(err.message);
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month]);

  return { logs, loading, error };
}
