import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { XIcon, PlusIcon } from 'lucide-react';

const PRESET_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
];

interface TagManagerProps {
  noteId: string;
}

export function TagManager({ noteId }: TagManagerProps) {
  const { tags, notes, loadTags, createTag, addTagToNote, removeTagFromNote } = useStore();
  const [showCreate, setShowCreate] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

  const note = notes.find((n) => n.id === noteId);
  const noteTagIds = note?.tagIds || [];
  const noteTags = tags.filter((t) => noteTagIds.includes(t.id));

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    const tag = await createTag(newTagName.trim(), selectedColor);
    await addTagToNote(noteId, tag.id);
    setNewTagName('');
    setShowCreate(false);
  };

  const handleAddTag = async (tagId: string) => {
    await addTagToNote(noteId, tagId);
  };

  const handleRemoveTag = async (tagId: string) => {
    await removeTagFromNote(noteId, tagId);
  };

  const availableTags = tags.filter((t) => !noteTagIds.includes(t.id));

  return (
    <div className="space-y-3">
      {/* Current note tags */}
      <div>
        <div className="flex items-center gap-1 flex-wrap">
          {noteTags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-white"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
              <button
                onClick={() => handleRemoveTag(tag.id)}
                className="hover:opacity-70 transition-opacity"
              >
                <XIcon size={12} />
              </button>
            </span>
          ))}
          {noteTags.length === 0 && (
            <span className="text-xs text-gray-400">暂无标签</span>
          )}
        </div>
      </div>

      {/* Available tags to add */}
      {availableTags.length > 0 && (
        <div className="space-y-1">
          <span className="text-xs text-gray-500">添加到笔记</span>
          <div className="flex items-center gap-1 flex-wrap">
            {availableTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => handleAddTag(tag.id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-white opacity-60 hover:opacity-100 transition-opacity"
                style={{ backgroundColor: tag.color }}
              >
                <PlusIcon size={10} />
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Create new tag */}
      {showCreate ? (
        <div className="space-y-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <input
            autoFocus
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="标签名称..."
            className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 focus:outline-none focus:ring-1 focus:ring-primary"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateTag();
              if (e.key === 'Escape') setShowCreate(false);
            }}
          />
          <div className="flex items-center gap-1">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-5 h-5 rounded-full transition-transform ${
                  selectedColor === color ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : ''
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCreateTag}
              className="flex-1 px-2 py-1 text-xs bg-primary text-white rounded hover:opacity-90 transition-opacity"
            >
              创建
            </button>
            <button
              onClick={() => setShowCreate(false)}
              className="flex-1 px-2 py-1 text-xs bg-gray-200 dark:bg-gray-600 rounded hover:opacity-90 transition-opacity"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary transition-colors"
        >
          <PlusIcon size={12} />
          新建标签
        </button>
      )}
    </div>
  );
}
