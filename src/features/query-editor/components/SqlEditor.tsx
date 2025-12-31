import { useEffect, useRef, useCallback } from 'react'
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightActiveLine,
} from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { sql, MySQL } from '@codemirror/lang-sql'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { bracketMatching, foldGutter, indentOnInput } from '@codemirror/language'
import { autocompletion, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { oneDark } from '@codemirror/theme-one-dark'
import { useAppStore } from '@/stores'

interface SqlEditorProps {
  value: string
  onChange: (value: string) => void
  onExecute: () => void
  readOnly?: boolean
  placeholder?: string
}

export function SqlEditor({
  value,
  onChange,
  onExecute,
  readOnly = false,
  placeholder,
}: SqlEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const { theme } = useAppStore()

  const handleExecute = useCallback(() => {
    onExecute()
    return true
  }, [onExecute])

  useEffect(() => {
    if (!editorRef.current) return

    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

    const extensions = [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      history(),
      foldGutter(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      autocompletion(),
      sql({ dialect: MySQL }),
      keymap.of([
        ...defaultKeymap,
        ...historyKeymap,
        ...closeBracketsKeymap,
        { key: 'Mod-Enter', run: handleExecute },
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString())
        }
      }),
      EditorView.theme({
        '&': {
          height: '100%',
          fontSize: '13px',
        },
        '.cm-scroller': {
          fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
          overflow: 'auto',
        },
        '.cm-content': {
          padding: '8px 0',
        },
        '.cm-line': {
          padding: '0 8px',
        },
        '.cm-gutters': {
          borderRight: 'none',
        },
      }),
      ...(isDark ? [oneDark] : []),
      ...(readOnly ? [EditorState.readOnly.of(true)] : []),
    ]

    // Add placeholder extension if provided
    if (placeholder && !value) {
      extensions.push(
        EditorView.theme({
          '.cm-content::before': {
            content: `"${placeholder}"`,
            position: 'absolute',
            color: 'var(--muted-foreground)',
            pointerEvents: 'none',
          },
        })
      )
    }

    const state = EditorState.create({
      doc: value,
      extensions,
    })

    const view = new EditorView({
      state,
      parent: editorRef.current,
    })

    viewRef.current = view

    return () => {
      view.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme])

  // Update content when value changes externally
  useEffect(() => {
    const view = viewRef.current
    if (!view) return

    const currentValue = view.state.doc.toString()
    if (currentValue !== value) {
      view.dispatch({
        changes: { from: 0, to: currentValue.length, insert: value },
      })
    }
  }, [value])

  return (
    <div ref={editorRef} className="h-full overflow-hidden border-b border-border bg-background" />
  )
}
