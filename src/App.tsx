import { useEffect } from 'react';
import { useStore } from './store';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { AIAssistant } from './components/AIAssistant';
import './App.css';

function App() {
  const { loadData, theme } = useStore();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <Editor />
      </div>
      <AIAssistant />
    </div>
  );
}

export default App;