import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearch } from '../hooks/useSearch';
import { useStore } from '../store';
import { debounce } from '../utils/debounce';

interface SearchModalProps {
  onClose: () => void;
}

export function SearchModal({ onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const results = useSearch(query);
  const { selectNote } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const debouncedSetQuery = useMemo(
    () => debounce((q: string) => setQuery(q), 300),
    []
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleResultClick = (noteId: string) => {
    selectNote(noteId);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  const getContentPreview = (content: string, maxLength: number = 100) => {
    const stripped = content.replace(/[#*`_~\[\]]/g, '').trim();
    if (stripped.length <= maxLength) return stripped;
    return stripped.slice(0, maxLength) + '...';
  };

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 bg-black/50 flex items-start justify-center pt-[15vh] z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => debouncedSetQuery(e.target.value)}
            placeholder="搜索笔记标题或内容..."
            className="w-full px-4 py-2 text-lg bg-gray-100 dark:bg-gray-700 border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-gray-200 placeholder-gray-500"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {query.trim() === '' ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              输入关键词搜索笔记
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              未找到匹配的笔记
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {results.map((note) => (
                <li
                  key={note.id}
                  onClick={() => handleResultClick(note.id)}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                >
                  <h3 className="font-medium text-gray-800 dark:text-gray-200 mb-1">
                    {note.title || '无标题笔记'}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                    {getContentPreview(note.content)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}