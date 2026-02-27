import { useVisualizerStore } from '../../store/visualizerStore'
import { motion } from 'framer-motion'
import { codeExamples, type ExampleKey } from '../../utils/codeExamples'
import { useState } from 'react'

export function EditorControls() {
    const {
        isRunning,
        currentStep,
        steps,
        runCode,
        nextStep,
        prevStep,
        reset,
        setCode
    } = useVisualizerStore()

    const [showExamples, setShowExamples] = useState(false)

    const canGoNext = isRunning && currentStep < steps.length - 1
    const canGoPrev = isRunning && currentStep > 0

    const handleRun = () => {
        if (isRunning) {
            reset()
        } else {
            runCode()
        }
    }

    const handleExampleSelect = (key: ExampleKey) => {
        setCode(codeExamples[key].code)
        setShowExamples(false)
        reset()
    }

    return (
        <div className="flex items-center gap-3">
            {/* Examples Dropdown */}
            <div className="relative">
                <button
                    onClick={() => setShowExamples(!showExamples)}
                    className="px-3 py-2 text-sm bg-dark-surface border border-dark-border rounded-lg 
                     hover:bg-dark-border transition-colors text-dark-muted hover:text-dark-text"
                >
                    Examples
                </button>

                {showExamples && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute right-0 top-full mt-2 w-56 bg-dark-surface border border-dark-border 
                       rounded-lg shadow-xl z-50 overflow-hidden"
                    >
                        {Object.entries(codeExamples).map(([key, example]) => (
                            <button
                                key={key}
                                onClick={() => handleExampleSelect(key as ExampleKey)}
                                className="w-full px-4 py-2 text-left text-sm text-dark-text hover:bg-dark-border 
                           transition-colors border-b border-dark-border last:border-b-0"
                            >
                                {example.name}
                            </button>
                        ))}
                    </motion.div>
                )}
            </div>

            {/* Step Counter */}
            {isRunning && (
                <div className="text-sm text-dark-muted px-3 py-1 bg-dark-surface rounded-lg border border-dark-border">
                    Step {currentStep + 1} / {steps.length}
                </div>
            )}

            {/* Navigation Controls */}
            <div className="flex items-center gap-1 bg-dark-surface rounded-lg border border-dark-border p-1">
                {/* Previous Button */}
                <motion.button
                    whileHover={{ scale: canGoPrev ? 1.05 : 1 }}
                    whileTap={{ scale: canGoPrev ? 0.95 : 1 }}
                    onClick={prevStep}
                    disabled={!canGoPrev}
                    className={`p-2 rounded-md transition-colors ${canGoPrev
                            ? 'hover:bg-dark-border text-dark-text'
                            : 'text-dark-muted/50 cursor-not-allowed'
                        }`}
                    title="Previous step (Left Arrow)"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </motion.button>

                {/* Run/Reset Button */}
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRun}
                    className={`px-4 py-2 rounded-md font-medium text-sm transition-all ${isRunning
                            ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                            : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                        }`}
                >
                    {isRunning ? (
                        <span className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <rect x="6" y="6" width="12" height="12" rx="1" />
                            </svg>
                            Reset
                        </span>
                    ) : (
                        <span className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                            </svg>
                            Run
                        </span>
                    )}
                </motion.button>

                {/* Next Button */}
                <motion.button
                    whileHover={{ scale: canGoNext ? 1.05 : 1 }}
                    whileTap={{ scale: canGoNext ? 0.95 : 1 }}
                    onClick={nextStep}
                    disabled={!canGoNext}
                    className={`p-2 rounded-md transition-colors ${canGoNext
                            ? 'hover:bg-dark-border text-dark-text'
                            : 'text-dark-muted/50 cursor-not-allowed'
                        }`}
                    title="Next step (Right Arrow)"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </motion.button>
            </div>
        </div>
    )
}
