import { useStore } from '../store';
import { BookIcon, SunIcon, MoonIcon } from 'lucide-react';

export function Toolbar() {
  const { theme, setTheme } = useStore();

  return (
    <div className="h-14 px-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
          <BookIcon size={18} className="text-white" />
        </div>
        <span className="font-semibold text-gray-800 dark:text-gray-100">笔记流</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
          title={theme === 'light' ? '切换到深色模式' : '切换到浅色模式'}
        >
          {theme === 'light' ? <MoonIcon size={20} /> : <SunIcon size={20} />}
        </button>
      </div>
    </div>
  );
}