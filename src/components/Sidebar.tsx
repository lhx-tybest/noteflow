import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store';
import type { Folder } from '../types';
import { FolderIcon, FileTextIcon, XIcon, ChevronDownIcon, ChevronRightIcon, PlusIcon, TagIcon } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';

interface TreeItemProps {
  folder: Folder;
  depth: number;
  onConfirmDelete: (title: string, message: string, onConfirm: () => void) => void;
}

function TreeItem({ folder, depth, onConfirmDelete }: TreeItemProps) {
  const { folders, notes, selectedNoteId, selectNote, deleteFolder, deleteNote } = useStore();
  const [expanded, setExpanded] = useState(true);
  const [showInput, setShowInput] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');

  const childFolders = folders.filter((f) => f.parentId === folder.id);
  const childNotes = notes.filter((n) => n.folderId === folder.id);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    useStore.getState().createNote(newNoteTitle, folder.id);
    setNewNoteTitle('');
    setShowInput(false);
  };

  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer group transition-colors"
        style={{ paddingLeft: `${depth * 16 + 12}px` }}
      >
        <button
          className="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          onClick={() => setExpanded(!expanded)}
        >
          {childFolders.length > 0 || childNotes.length > 0
            ? expanded
              ? <ChevronDownIcon size={14} />
              : <ChevronRightIcon size={14} />
            : null}
        </button>
        <FolderIcon size={16} className="text-indigo-500 dark:text-indigo-400" />
        <span className="flex-1 truncate text-sm text-gray-700 dark:text-gray-200" onClick={() => setExpanded(!expanded)}>
          {folder.name}
        </span>
        <button
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-all"
          onClick={(e) => {
            e.stopPropagation();
            onConfirmDelete(
              '删除文件夹',
              `确定删除文件夹 "${folder.name}"？`,
              () => deleteFolder(folder.id)
            );
          }}
        >
          <XIcon size={14} />
        </button>
      </div>

      {expanded && (
        <div>
          {childFolders.map((child) => (
            <TreeItem key={child.id} folder={child} depth={depth + 1} onConfirmDelete={onConfirmDelete} />
          ))}
          {childNotes.map((note) => (
            <div
              key={note.id}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                selectedNoteId === note.id
                  ? 'bg-selected-light dark:bg-selected-dark text-primary'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'
              }`}
              style={{ paddingLeft: `${(depth + 1) * 16 + 12}px` }}
              onClick={() => selectNote(note.id)}
            >
              <FileTextIcon size={16} className={selectedNoteId === note.id ? 'text-primary' : 'text-gray-400'} />
              <span className="flex-1 truncate text-sm">{note.title}</span>
              <button
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  onConfirmDelete(
                    '删除笔记',
                    `确定删除笔记 "${note.title}"？`,
                    () => deleteNote(note.id)
                  );
                }}
              >
                <XIcon size={14} />
              </button>
            </div>
          ))}
          {showInput ? (
            <form onSubmit={handleCreateNote} className="px-3" style={{ paddingLeft: `${(depth + 1) * 16 + 12}px` }}>
              <input
                autoFocus
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="笔记标题..."
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                onBlur={() => setShowInput(false)}
              />
            </form>
          ) : (
            <button
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-primary px-3 py-1.5 transition-colors"
              style={{ paddingLeft: `${(depth + 1) * 16 + 12}px` }}
              onClick={() => setShowInput(true)}
            >
              <PlusIcon size={12} /> 新建笔记
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { folders, notes, tags, selectedNoteId, selectNote, createFolder, deleteNote, createNote, loadTags, sortBy, sortOrder, setSortBy, setSortOrder } = useStore();
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  // Load tags on mount
  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const rootFolders = folders.filter((f) => f.parentId === null);
  let displayNotes = notes.filter((n) => n.folderId === null);

  // Filter by selected tag
  if (selectedTagId) {
    displayNotes = displayNotes.filter((n) => n.tagIds.includes(selectedTagId));
  }

  // Sort notes
  const sortedNotes = useMemo(() => {
    const sorted = [...displayNotes];
    sorted.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else {
        cmp = a[sortBy] - b[sortBy];
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [displayNotes, sortBy, sortOrder]);

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    createFolder(newFolderName);
    setNewFolderName('');
    setShowFolderInput(false);
  };

  return (
    <div className="w-64 h-full bg-sidebar-light dark:bg-sidebar-dark border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <FileTextIcon size={20} className="text-primary" />
          笔记流
        </h1>
      </div>

      {/* Tag filter section */}
      {tags.length > 0 && (
        <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-1 mb-2">
            <TagIcon size={12} className="text-gray-400" />
            <span className="text-xs text-gray-500">标签筛选</span>
            {selectedTagId && (
              <button
                onClick={() => setSelectedTagId(null)}
                className="ml-auto text-xs text-gray-400 hover:text-primary"
              >
                清除
              </button>
            )}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setSelectedTagId(selectedTagId === tag.id ? null : tag.id)}
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs text-white transition-opacity ${
                  selectedTagId === tag.id ? 'opacity-100 ring-1 ring-offset-1 ring-gray-400' : 'opacity-60 hover:opacity-100'
                }`}
                style={{ backgroundColor: tag.color }}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
        {rootFolders.map((folder) => (
          <TreeItem key={folder.id} folder={folder} depth={0} onConfirmDelete={(title, message, onConfirm) => setConfirmState({ title, message, onConfirm })} />
        ))}

        {sortedNotes.map((note) => (
          <div
            key={note.id}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
              selectedNoteId === note.id
                ? 'bg-selected-light dark:bg-selected-dark text-primary'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'
            }`}
            onClick={() => selectNote(note.id)}
          >
            <FileTextIcon size={16} className={selectedNoteId === note.id ? 'text-primary' : 'text-gray-400'} />
            <span className="flex-1 truncate text-sm">{note.title}</span>
            <button
              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmState({
                  title: '删除笔记',
                  message: `确定删除笔记 "${note.title}"？`,
                  onConfirm: () => deleteNote(note.id),
                });
              }}
            >
              <XIcon size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-gray-200 dark:border-gray-700 space-y-1">
        {/* Sort options */}
        <div className="flex items-center gap-1 px-3 py-1.5">
          <span className="text-xs text-gray-400">排序:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-xs bg-transparent text-gray-500 dark:text-gray-400 border-none focus:outline-none cursor-pointer"
          >
            <option value="updatedAt">更新时间</option>
            <option value="createdAt">创建时间</option>
            <option value="title">标题</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="text-xs text-gray-400 hover:text-primary ml-1"
            title={sortOrder === 'asc' ? '升序' : '降序'}
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
        {showFolderInput ? (
          <form onSubmit={handleCreateFolder}>
            <input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="文件夹名称..."
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              onBlur={() => setShowFolderInput(false)}
            />
          </form>
        ) : (
          <button
            className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-primary px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            onClick={() => setShowFolderInput(true)}
          >
            <PlusIcon size={16} /> 新建文件夹
          </button>
        )}
        <button
          className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-primary px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          onClick={() => createNote('无标题笔记')}
        >
          <PlusIcon size={16} /> 新建笔记
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmState !== null}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onConfirm={() => {
          confirmState?.onConfirm();
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}