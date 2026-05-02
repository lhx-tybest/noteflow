import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { BotIcon, SettingsIcon, XIcon, SendIcon, Loader2 } from 'lucide-react';

export function AIAssistant() {
  const { theme } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'continue' | 'summarize' | 'polish'>('continue');
  const [apiKey, setApiKey] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('noteflow-ai-config');
    if (stored) {
      const config = JSON.parse(stored);
      setApiKey(config.apiKey || '');
      setEndpoint(config.endpoint || '');
    }
  }, []);

  const saveSettings = () => {
    const config = { apiKey, endpoint };
    localStorage.setItem('noteflow-ai-config', JSON.stringify(config));
    setShowSettings(false);
  };

  const handleSubmit = async () => {
    if (!message.trim() || !apiKey) return;

    setIsLoading(true);
    setResponse('');

    try {
      const systemPrompt = mode === 'continue'
        ? '你是一个写作助手，根据用户输入的内容继续写作，只返回续写的内容，不要解释。'
        : mode === 'summarize'
        ? '你是一个总结助手，用简洁的语言总结用户提供的笔记内容，只返回总结，不要解释。'
        : '你是一个润色助手，优化用户选中内容的表达，只返回润色后的内容，不要解释。';

      const res = await fetch(endpoint || 'https://api.minimax.chat/v1/text/chatcompletion_pro', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'MiniMax-Text-01',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message },
          ],
          stream: true,
        }),
      });

      if (!res.ok) throw new Error('API request failed');

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let result = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.choices?.[0]?.delta?.content) {
                result += data.choices[0].delta.content;
                setResponse(result);
              }
            } catch {}
          }
        }
      }

      setResponse(result);
    } catch (err) {
      setResponse('错误: ' + (err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105 hover:shadow-xl"
        onClick={() => setIsOpen(!isOpen)}
        title="AI 助手"
      >
        <BotIcon size={24} />
      </button>

      {isOpen && (
        <div className={`fixed bottom-24 right-6 w-96 max-h-[520px] ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} flex flex-col overflow-hidden`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary/5 to-secondary/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <BotIcon size={16} className="text-white" />
              </div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-200">AI 助手</h3>
            </div>
            <div className="flex gap-2">
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                onClick={() => setShowSettings(!showSettings)}
              >
                <SettingsIcon size={18} />
              </button>
              <button
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                <XIcon size={18} />
              </button>
            </div>
          </div>

          {showSettings ? (
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">API 地址</label>
                <input
                  type="text"
                  value={endpoint}
                  onChange={(e) => setEndpoint(e.target.value)}
                  placeholder="https://api.minimax.chat/v1/text/chatcompletion_pro"
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">API 密钥</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="输入 API 密钥..."
                  className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <button
                onClick={saveSettings}
                className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
              >
                保存设置
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2 px-5 py-3 border-b border-gray-200 dark:border-gray-700">
                {(['continue', 'summarize', 'polish'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`px-4 py-1.5 text-sm rounded-full transition-all ${
                      mode === m
                        ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-sm'
                        : theme === 'dark'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {m === 'continue' ? '续写' : m === 'summarize' ? '总结' : '润色'}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {response && (
                  <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm whitespace-pre-wrap leading-relaxed">
                    {response}
                  </div>
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Loader2 size={16} className="animate-spin" /> 思考中...
                  </div>
                )}
              </div>

              <div className="p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    mode === 'continue'
                      ? '在此粘贴笔记内容...'
                      : mode === 'summarize'
                      ? '在此粘贴要总结的笔记...'
                      : '在此粘贴要润色的内容...'
                  }
                  className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  rows={3}
                />
                <button
                  onClick={handleSubmit}
                  disabled={!message.trim() || !apiKey || isLoading}
                  className="mt-3 w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> 处理中...
                    </>
                  ) : (
                    <>
                      <SendIcon size={16} /> 发送
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}