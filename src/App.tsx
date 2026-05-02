import { useEffect, useState } from 'react';
import { useStore } from './store';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { AIAssistant } from './components/AIAssistant';
import { SearchModal } from './components/SearchModal';
import './App.css';

function App() {
  const { loadData, theme } = useStore();
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <Editor />
      </div>
      <AIAssistant />
      {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
    </div>
  );
}

export default App;