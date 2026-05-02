import { useState, useEffect } from 'react';
import { db } from '../db';
import type { AIConfig } from '../types';

const defaultConfig: AIConfig = {
  id: 'main',
  apiKey: '',
  endpoint: 'https://api.minimax.chat/v1/text/chatcompletion_pro',
  model: 'MiniMax-Text-01',
  enabledModes: ['continue', 'summarize', 'polish'],
};

export function useAIConfig() {
  const [config, setConfig] = useState<AIConfig>(defaultConfig);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      const dbConfig = await db.config.get('main');
      if (dbConfig?.aiConfig) {
        setConfig(dbConfig.aiConfig);
      }
      setIsLoaded(true);
    };
    loadConfig();
  }, []);

  const updateConfig = async (updates: Partial<AIConfig>) => {
    const newConfig = { ...config, ...updates };
    const existing = await db.config.get('main');
    if (existing) {
      await db.config.update('main', { aiConfig: newConfig });
    } else {
      await db.config.add({ id: 'main', apiKey: '', endpoint: '', theme: 'light', aiConfig: newConfig });
    }
    setConfig(newConfig);
  };

  return { config, updateConfig, isLoaded };
}