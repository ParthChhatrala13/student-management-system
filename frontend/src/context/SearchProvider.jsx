import { useMemo, useState } from 'react';
import { SearchContext } from './SearchContext';

export const SearchProvider = ({ children }) => {
  const [query, setQuery] = useState('');

  const value = useMemo(() => {
    return {
      query,
      setQuery,
      clearQuery: () => setQuery(''),
    };
  }, [query]);

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
};

