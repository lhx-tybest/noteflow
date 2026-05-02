import Dexie, { type Table } from 'dexie';
import type { Folder, Note, Config } from '../types';

export class NoteFlowDB extends Dexie {
  folders!: Table<Folder>;
  notes!: Table<Note>;
  config!: Table<Config>;

  constructor() {
    super('noteflow');
    this.version(1).stores({
      folders: 'id, name, parentId, createdAt',
      notes: 'id, title, folderId, createdAt, updatedAt',
      config: 'id',
    });
  }
}

export const db = new NoteFlowDB();