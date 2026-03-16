import { useContext } from 'react';
import { SearchContext } from './SearchContext';

export const useSearch = () => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch must be used within a SearchProvider');
  return ctx;
};

