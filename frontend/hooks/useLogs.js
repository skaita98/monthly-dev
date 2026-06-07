'use client';

import { useState, useEffect, useCallback } from 'react';
import { logsApi } from '../lib/api';

export function useLogs(date) {
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLog = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError(null);
    try {
      const data = await logsApi.getLog(date);
      setLog(data.log);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const updateLog = useCallback(async (updates) => {
    try {
      const data = await logsApi.updateLog(date, updates);
      setLog(data.log);
      return data.log;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [date]);

  return { log, setLog, loading, error, refetch: fetchLog, updateLog };
}

export function useMonthLogs(year, month) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!year || !month) return;
    setLoading(true);
    logsApi.getMonthLogs(year, month)
      .then(data => setLogs(data.logs || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [year, month]);

  return { logs, loading, error };
}
