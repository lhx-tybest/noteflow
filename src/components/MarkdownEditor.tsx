import { useEffect, useRef, useCallback } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { useStore } from '../store';

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export function MarkdownEditor({ content, onChange }: MarkdownEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const { theme } = useStore();

  const createEditor = useCallback((parent: HTMLElement, text: string) => {
    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      keymap.of(defaultKeymap),
      markdown(),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString());
        }
      }),
      EditorView.lineWrapping,
    ];

    if (theme === 'dark') {
      extensions.push(oneDark);
    }

    return new EditorView({
      state: EditorState.create({
        doc: text,
        extensions,
      }),
      parent,
    });
  }, [theme, onChange]);

  useEffect(() => {
    if (!editorRef.current) return;

    if (viewRef.current) {
      viewRef.current.destroy();
    }

    viewRef.current = createEditor(editorRef.current, content);

    return () => {
      viewRef.current?.destroy();
    };
  }, [createEditor]);

  useEffect(() => {
    if (viewRef.current && viewRef.current.state.doc.toString() !== content) {
      viewRef.current.dispatch({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: content,
        },
      });
    }
  }, [content]);

  return <div ref={editorRef} className="flex-1 overflow-auto" />;
}

interface MarkdownPreviewProps {
  content: string;
}

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const html = marked(content) as string;
  const sanitized = DOMPurify.sanitize(html);

  return (
    <div
      className="flex-1 p-4 overflow-auto prose dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}