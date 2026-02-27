import Editor from '@monaco-editor/react'
import { useVisualizerStore, useCurrentLine } from '../../store/visualizerStore'
import { useEffect, useRef } from 'react'
import type { editor } from 'monaco-editor'

export function CodeEditor() {
    const { code, setCode, isRunning } = useVisualizerStore()
    const currentLine = useCurrentLine()
    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
    const decorationsRef = useRef<string[]>([])

    // Update line highlighting when step changes
    useEffect(() => {
        if (editorRef.current && isRunning && currentLine > 0) {
            const editor = editorRef.current

            // Clear old decorations and add new one
            decorationsRef.current = editor.deltaDecorations(
                decorationsRef.current,
                [{
                    range: {
                        startLineNumber: currentLine,
                        startColumn: 1,
                        endLineNumber: currentLine,
                        endColumn: 1
                    },
                    options: {
                        isWholeLine: true,
                        className: 'active-line-highlight',
                        glyphMarginClassName: 'active-line-glyph'
                    }
                }]
            )

            // Reveal the line
            editor.revealLineInCenter(currentLine)
        } else if (editorRef.current && !isRunning) {
            // Clear decorations when not running
            decorationsRef.current = editorRef.current.deltaDecorations(
                decorationsRef.current,
                []
            )
        }
    }, [currentLine, isRunning])

    const handleEditorMount = (editor: editor.IStandaloneCodeEditor) => {
        editorRef.current = editor
    }

    return (
        <Editor
            height="100%"
            defaultLanguage="javascript"
            value={code}
            onChange={(value) => setCode(value || '')}
            onMount={handleEditorMount}
            theme="vs-dark"
            options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                padding: { top: 16, bottom: 16 },
                renderLineHighlight: 'none',
                scrollbar: {
                    vertical: 'auto',
                    horizontal: 'auto',
                    verticalScrollbarSize: 8,
                    horizontalScrollbarSize: 8
                },
                readOnly: isRunning
            }}
        />
    )
}
