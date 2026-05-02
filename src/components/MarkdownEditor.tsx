import { useEffect, useRef, useMemo } from 'react';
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

  // 缓存extensions，避免每次render重新创建
  const extensions = useMemo(() => {
    const base = [
      lineNumbers(),
      highlightActiveLine(),
      keymap.of(defaultKeymap),
      markdown(),
      EditorView.lineWrapping,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString());
        }
      }),
    ];
    if (theme === 'dark') {
      base.push(oneDark);
    }
    return base;
  }, [theme, onChange]);

  // 初始化Editor - 只在extensions变化时重建
  useEffect(() => {
    if (!editorRef.current) return;

    const state = EditorState.create({
      doc: content,
      extensions,
    });

    viewRef.current = new EditorView({
      state,
      parent: editorRef.current,
    });

    return () => {
      viewRef.current?.destroy();
      viewRef.current = null;
    };
  }, [extensions]);

  // 只在外部content变化时更新（不从editor来的变化）
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    const currentContent = view.state.doc.toString();
    // 如果外部content与当前编辑器内容不同，则更新
    // 使用简单的字符串比较，CodeMirror会在用户输入时自动更新内部状态
    if (currentContent !== content) {
      view.dispatch({
        changes: { from: 0, to: currentContent.length, insert: content },
      });
    }
  }, [content]);

  return (
    <div ref={editorRef} className="h-full w-full overflow-hidden" style={{ minHeight: 0, height: '100%' }} />
  );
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
