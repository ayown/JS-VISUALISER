import { CallStack } from './CallStack'
import { ExecutionContext } from './ExecutionContext'
import { WebAPIs } from './WebAPIs'
import { TaskQueue } from './TaskQueue'
import { MicrotaskQueue } from './MicrotaskQueue'
import { EventLoop } from './EventLoop'
import { ConsoleOutput } from './ConsoleOutput'
import { StepDescription } from './StepDescription'
import { useVisualizerStore } from '../../store/visualizerStore'
import { motion } from 'framer-motion'

export function VisualizerLayout() {
    const { isRunning } = useVisualizerStore()

    if (!isRunning) {
        return (
            <div className="h-full flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md"
                >
                    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 
                          border border-indigo-500/30 flex items-center justify-center">
                        <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-semibold text-dark-text mb-2">Ready to Visualize</h2>
                    <p className="text-dark-muted text-sm mb-6">
                        Write or paste your JavaScript code in the editor, then click <span className="text-green-400">Run</span> to see
                        how it executes step by step.
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-left text-xs">
                        <div className="p-3 bg-dark-surface rounded-lg border border-dark-border">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                <span className="text-indigo-400 font-medium">Call Stack</span>
                            </div>
                            <p className="text-dark-muted">Track function calls and returns</p>
                        </div>
                        <div className="p-3 bg-dark-surface rounded-lg border border-dark-border">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-purple-500" />
                                <span className="text-purple-400 font-medium">Microtasks</span>
                            </div>
                            <p className="text-dark-muted">Promise callbacks queue</p>
                        </div>
                        <div className="p-3 bg-dark-surface rounded-lg border border-dark-border">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-green-400 font-medium">Task Queue</span>
                            </div>
                            <p className="text-dark-muted">setTimeout callbacks</p>
                        </div>
                        <div className="p-3 bg-dark-surface rounded-lg border border-dark-border">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-amber-500" />
                                <span className="text-amber-400 font-medium">Web APIs</span>
                            </div>
                            <p className="text-dark-muted">Browser API operations</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="p-2 space-y-2">
            {/* Step Description */}
            <StepDescription />

            {/* Main Grid */}
            <div className="grid grid-cols-2 gap-2">
                {/* Left Column */}
                <div className="space-y-2">
                    <CallStack />
                    <ExecutionContext />
                </div>

                {/* Right Column */}
                <div className="space-y-2">
                    <EventLoop />
                    <WebAPIs />
                </div>
            </div>

            {/* Queues Row */}
            <div className="grid grid-cols-2 gap-2">
                <MicrotaskQueue />
                <TaskQueue />
            </div>

            {/* Console Output */}
            <ConsoleOutput />
        </div>
    )
}
