import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import type { Folder, Note, AIConfig } from '../types';

interface AppState {
  folders: Folder[];
  notes: Note[];
  selectedNoteId: string | null;
  theme: 'light' | 'dark';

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
  selectedNoteId: null,
  theme: 'light',

  loadData: async () => {
    const folders = await db.folders.toArray();
    const notes = await db.notes.toArray();
    const config = await db.config.get('main');
    set({
      folders,
      notes,
      theme: config?.theme || 'light',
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
}));