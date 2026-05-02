import { useMemo } from 'react';
import { useStore } from '../store';

export function useSearch(query: string) {
  const { notes } = useStore();

  const results = useMemo(() => {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase();
    return notes.filter(note =>
      note.title.toLowerCase().includes(lowerQuery) ||
      note.content.toLowerCase().includes(lowerQuery)
    ).slice(0, 20);  // 限制最多20条
  }, [query, notes]);

  return results;
}