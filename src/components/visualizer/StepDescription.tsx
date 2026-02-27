import { useVisualizerStore, useCurrentStepState } from '../../store/visualizerStore'
import { motion } from 'framer-motion'

export function StepDescription() {
    const { currentStep, steps } = useVisualizerStore()
    const stepState = useCurrentStepState()

    if (!stepState) return null

    return (
        <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-dark-surface border border-indigo-500/30 rounded-xl p-4"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-indigo-400 bg-indigo-500/20 px-2 py-0.5 rounded">
                            Step {currentStep + 1} of {steps.length}
                        </span>
                        {stepState.currentLine > 0 && (
                            <span className="text-xs text-dark-muted">
                                Line {stepState.currentLine}
                            </span>
                        )}
                    </div>
                    <p className="text-dark-text font-medium">{stepState.description}</p>
                </div>

                {/* Progress bar */}
                <div className="w-32">
                    <div className="text-xs text-dark-muted mb-1 text-right">
                        {Math.round((currentStep / (steps.length - 1)) * 100)}%
                    </div>
                    <div className="h-1.5 bg-dark-border rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
