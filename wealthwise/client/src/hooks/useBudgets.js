import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export default function useBudgets(month) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const r = await api.get('/budgets', { params: { month } });
      setBudgets(r.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [month]);

  useEffect(() => { fetch(); }, [fetch]);

  const set = async (category, amount) => {
    await api.post('/budgets', { category, amount });
    fetch();
  };

  const remove = async (category) => {
    await api.delete(`/budgets/${category}`);
    fetch();
  };

  return { budgets, loading, set, remove, refresh: fetch };
}
