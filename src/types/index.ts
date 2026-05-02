export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  createdAt: number;
  updatedAt: number;
  tagIds: string[];
}

export interface AIConfig {
  id: string;
  apiKey: string;
  endpoint: string;
  model: string;
  enabledModes: ('continue' | 'summarize' | 'polish')[];
}

export interface Config {
  id?: string;
  apiKey: string;
  endpoint: string;
  theme: 'light' | 'dark';
  aiConfig?: AIConfig;
  sortBy?: 'updatedAt' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
}