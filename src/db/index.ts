import Dexie, { type Table } from 'dexie';
import type { Folder, Note, Config, Tag } from '../types';

export class NoteFlowDB extends Dexie {
  folders!: Table<Folder>;
  notes!: Table<Note>;
  config!: Table<Config>;
  tags!: Table<Tag>;

  constructor() {
    super('noteflow');
    this.version(2).stores({
      folders: 'id, name, parentId, createdAt',
      notes: 'id, title, folderId, createdAt, updatedAt, *tagIds',
      config: 'id',
      tags: 'id, name',
    });
  }
}

export const db = new NoteFlowDB();