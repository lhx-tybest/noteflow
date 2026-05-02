import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { MarkdownEditor, MarkdownPreview } from './MarkdownEditor';
import { TagManager } from './TagManager';
import { FileTextIcon } from 'lucide-react';

export function Editor() {
  const { notes, selectedNoteId, updateNote } = useStore();
  const [localContent, setLocalContent] = useState('');
  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  useEffect(() => {
    if (selectedNote) {
      setLocalContent(selectedNote.content);
    } else {
      setLocalContent('');
    }
  }, [selectedNote?.id]);

  const handleChange = (content: string) => {
    setLocalContent(content);
    if (selectedNoteId) {
      updateNote(selectedNoteId, { content });
    }
  };

  if (!selectedNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
            <FileTextIcon size={32} className="text-primary/60" />
          </div>
          <p className="text-gray-400 dark:text-gray-500">选择一篇笔记或创建新笔记</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 space-y-3">
        <input
          type="text"
          value={selectedNote.title}
          onChange={(e) => updateNote(selectedNoteId!, { title: e.target.value })}
          className="w-full text-xl font-semibold bg-transparent border-none focus:outline-none text-gray-800 dark:text-gray-100 placeholder:text-gray-400"
          placeholder="笔记标题..."
        />
        <TagManager noteId={selectedNote.id} />
      </div>

      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
        <div className="flex-1 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden">
          <MarkdownEditor content={localContent} onChange={handleChange} />
        </div>
        <div className="flex-1 bg-gray-50/50 dark:bg-gray-800/50 overflow-hidden">
          <MarkdownPreview content={localContent} />
        </div>
      </div>
    </div>
  );
}