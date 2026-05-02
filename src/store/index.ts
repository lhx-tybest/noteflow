import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import type { Folder, Note, AIConfig, Tag } from '../types';

interface AppState {
  folders: Folder[];
  notes: Note[];
  tags: Tag[];
  selectedNoteId: string | null;
  theme: 'light' | 'dark';
  sortBy: 'updatedAt' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';

  // Actions
  loadData: () => Promise<void>;
  createFolder: (name: string, parentId?: string | null) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  createNote: (title: string, folderId?: string | null) => Promise<Note>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  selectNote: (id: string | null) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setAIConfig: (aiConfig: AIConfig) => Promise<void>;
  getAIConfig: () => Promise<AIConfig | null>;
  loadTags: () => Promise<void>;
  createTag: (name: string, color: string) => Promise<Tag>;
  deleteTag: (id: string) => Promise<void>;
  addTagToNote: (noteId: string, tagId: string) => Promise<void>;
  removeTagFromNote: (noteId: string, tagId: string) => Promise<void>;
  setSortBy: (sortBy: 'updatedAt' | 'createdAt' | 'title') => void;
  setSortOrder: (sortOrder: 'asc' | 'desc') => void;
}

// Helper to upsert config record (used internally by setTheme/setAIConfig)
async function upsertConfig(updates: { theme?: 'light' | 'dark'; aiConfig?: AIConfig }) {
  const existing = await db.config.get('main');
  if (existing) {
    await db.config.update('main', updates);
  } else {
    await db.config.add({ id: 'main', apiKey: '', endpoint: '', theme: 'light', ...updates });
  }
}

export const useStore = create<AppState>((set, get) => ({
  folders: [],
  notes: [],
  tags: [],
  selectedNoteId: null,
  theme: 'light',
  sortBy: 'updatedAt',
  sortOrder: 'desc',

  loadData: async () => {
    const folders = await db.folders.toArray();
    const notes = await db.notes.toArray();
    const tags = await db.tags.toArray();
    const config = await db.config.get('main');
    set({
      folders,
      notes,
      tags,
      theme: config?.theme || 'light',
      sortBy: config?.sortBy || 'updatedAt',
      sortOrder: config?.sortOrder || 'desc',
    });
  },

  createFolder: async (name, parentId = null) => {
    const folder: Folder = {
      id: uuidv4(),
      name,
      parentId,
      createdAt: Date.now(),
    };
    await db.folders.add(folder);
    set((state) => ({ folders: [...state.folders, folder] }));
  },

  deleteFolder: async (id) => {
    await db.folders.delete(id);
    // Move notes in this folder to root
    const notes = get().notes.filter((n) => n.folderId === id);
    for (const note of notes) {
      await db.notes.update(note.id, { folderId: null });
    }
    const updatedNotes = get().notes.map((n) =>
      n.folderId === id ? { ...n, folderId: null } : n
    );
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
      notes: updatedNotes,
    }));
  },

  createNote: async (title, folderId = null) => {
    const note: Note = {
      id: uuidv4(),
      title,
      content: '',
      folderId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tagIds: [],
    };
    await db.notes.add(note);
    set((state) => ({ notes: [...state.notes, note] }));
    return note;
  },

  updateNote: async (id, updates) => {
    const updatedData = { ...updates, updatedAt: Date.now() };
    await db.notes.update(id, updatedData);
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...updatedData } : n
      ),
    }));
  },

  deleteNote: async (id) => {
    await db.notes.delete(id);
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
      selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
    }));
  },

  selectNote: (id) => set({ selectedNoteId: id }),

  setTheme: async (theme) => {
    await upsertConfig({ theme });
    set({ theme });
  },

  setAIConfig: async (aiConfig) => {
    await upsertConfig({ aiConfig });
  },

  getAIConfig: async () => {
    const config = await db.config.get('main');
    return config?.aiConfig || null;
  },

  loadTags: async () => {
    const tags = await db.tags.toArray();
    set({ tags });
  },

  createTag: async (name, color) => {
    const tag: Tag = {
      id: uuidv4(),
      name,
      color,
      createdAt: Date.now(),
    };
    await db.tags.add(tag);
    set((state) => ({ tags: [...state.tags, tag] }));
    return tag;
  },

  deleteTag: async (id) => {
    await db.tags.delete(id);
    // Remove tag from all notes
    const notesWithTag = get().notes.filter((n) => n.tagIds.includes(id));
    for (const note of notesWithTag) {
      const newTagIds = note.tagIds.filter((tid) => tid !== id);
      await db.notes.update(note.id, { tagIds: newTagIds });
    }
    const updatedNotes = get().notes.map((n) =>
      n.tagIds.includes(id) ? { ...n, tagIds: n.tagIds.filter((tid) => tid !== id) } : n
    );
    set((state) => ({
      tags: state.tags.filter((t) => t.id !== id),
      notes: updatedNotes,
    }));
  },

  addTagToNote: async (noteId, tagId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note || note.tagIds.includes(tagId)) return;
    const newTagIds = [...note.tagIds, tagId];
    await db.notes.update(noteId, { tagIds: newTagIds });
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === noteId ? { ...n, tagIds: newTagIds } : n
      ),
    }));
  },

  removeTagFromNote: async (noteId, tagId) => {
    const note = get().notes.find((n) => n.id === noteId);
    if (!note) return;
    const newTagIds = note.tagIds.filter((id) => id !== tagId);
    await db.notes.update(noteId, { tagIds: newTagIds });
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === noteId ? { ...n, tagIds: newTagIds } : n
      ),
    }));
  },

  setSortBy: async (sortBy) => {
    const existing = await db.config.get('main');
    if (existing) {
      await db.config.update('main', { sortBy });
    }
    set({ sortBy });
  },

  setSortOrder: async (sortOrder) => {
    const existing = await db.config.get('main');
    if (existing) {
      await db.config.update('main', { sortOrder });
    }
    set({ sortOrder });
  },
}));