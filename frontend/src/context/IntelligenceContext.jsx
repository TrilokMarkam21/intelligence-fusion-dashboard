import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const IntelligenceContext = createContext(null);

const defaultFilters = {
  search: '',
  types: ['OSINT', 'HUMINT', 'IMINT'],
  startDate: '',
  endDate: '',
  tags: ''
};

export const IntelligenceProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({});
  const [filters, setFilters] = useState(defaultFilters);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const queryParams = useMemo(() => {
    const params = {
      limit: 1000,
      search: filters.search || undefined,
      types: filters.types.join(','),
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      tags: filters.tags || undefined
    };

    Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
    return params;
  }, [filters]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [itemsResponse, summaryResponse] = await Promise.all([
        api.get('/intelligence', { params: queryParams }),
        api.get('/intelligence/summary')
      ]);

      setItems(itemsResponse.data.items || []);
      setSummary(summaryResponse.data.summary || {});
      setLastUpdated(new Date());
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      items,
      summary,
      filters,
      selectedItem,
      loading,
      error,
      lastUpdated,
      setFilters,
      setSelectedItem,
      refresh,
      clearError: () => setError('')
    }),
    [items, summary, filters, selectedItem, loading, error, lastUpdated, refresh]
  );

  return <IntelligenceContext.Provider value={value}>{children}</IntelligenceContext.Provider>;
};

export const useIntelligence = () => {
  const context = useContext(IntelligenceContext);
  if (!context) {
    throw new Error('useIntelligence must be used within IntelligenceProvider');
  }
  return context;
};

