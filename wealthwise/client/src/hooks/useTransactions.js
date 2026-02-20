// hooks/useTransactions.js
import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export default function useTransactions(month) {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary]           = useState(null);
  const [loading, setLoading]           = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [txnRes, sumRes] = await Promise.all([
        api.get('/transactions', { params: { month } }),
        api.get('/transactions/summary', { params: { month } }),
      ]);
      setTransactions(txnRes.data.data);
      setSummary(sumRes.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month]);

  useEffect(() => { fetch(); }, [fetch]);

  const add = async (data) => {
    await api.post('/transactions', data);
    fetch();
  };

  const remove = async (id) => {
    await api.delete(`/transactions/${id}`);
    setTransactions(prev => prev.filter(t => t._id !== id));
  };

  return { transactions, summary, loading, add, remove, refresh: fetch };
}
