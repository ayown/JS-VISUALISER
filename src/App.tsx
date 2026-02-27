import { CodeEditor } from './components/editor/CodeEditor'
import { EditorControls } from './components/editor/EditorControls'
import { VisualizerLayout } from './components/visualizer/VisualizerLayout'
import { useVisualizerStore } from './store/visualizerStore'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

function App() {
    const { error } = useVisualizerStore()

    // Enable keyboard shortcuts
    useKeyboardShortcuts()

    return (
        <div className="min-h-screen bg-dark-bg text-dark-text">
            {/* Header */}
            <header className="border-b border-dark-border px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">JS</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white">JS Visualizer</h1>
                            <p className="text-xs text-dark-muted">JavaScript Execution Visualizer</p>
                        </div>
                    </div>
                    <EditorControls />
                </div>
            </header>

            {/* Error Banner */}
            {error && (
                <div className="bg-red-500/20 border-b border-red-500/50 px-6 py-3">
                    <p className="text-red-400 text-sm font-mono">{error}</p>
                </div>
            )}

            {/* Main Content */}
            <main className="flex h-[calc(100vh-73px)]">
                {/* Code Editor Panel */}
                <div className="w-1/2 border-r border-dark-border flex flex-col">
                    <div className="px-4 py-2 border-b border-dark-border bg-dark-surface/50">
                        <span className="text-sm text-dark-muted">Code Editor</span>
                    </div>
                    <div className="flex-1">
                        <CodeEditor />
                    </div>
                </div>

                {/* Visualizer Panel */}
                <div className="w-1/2 overflow-auto">
                    <VisualizerLayout />
                </div>
            </main>
        </div>
    )
}

export default App
