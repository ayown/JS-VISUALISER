import { motion } from 'framer-motion'
import { useEventLoopPhase } from '../../store/visualizerStore'

export function EventLoop() {
    const phase = useEventLoopPhase()

    const getPhaseInfo = () => {
        switch (phase) {
            case 'executing':
                return { label: 'Executing Code', color: 'text-green-400', bg: 'bg-green-500' }
            case 'checkingMicrotasks':
                return { label: 'Checking Microtasks', color: 'text-purple-400', bg: 'bg-purple-500' }
            case 'runningMicrotask':
                return { label: 'Running Microtask', color: 'text-purple-400', bg: 'bg-purple-500' }
            case 'checkingTasks':
                return { label: 'Checking Tasks', color: 'text-green-400', bg: 'bg-green-500' }
            case 'runningTask':
                return { label: 'Running Task', color: 'text-green-400', bg: 'bg-green-500' }
            case 'checkingWebAPIs':
                return { label: 'Checking Web APIs', color: 'text-amber-400', bg: 'bg-amber-500' }
            default:
                return { label: 'Idle', color: 'text-dark-muted', bg: 'bg-dark-muted' }
        }
    }

    const phaseInfo = getPhaseInfo()
    const isActive = phase !== 'idle'

    return (
        <div className="bg-dark-surface border border-rose-500/30 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-dark-border/50 flex items-center gap-2">
                <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <h3 className="text-sm font-semibold text-rose-400">Event Loop</h3>
            </div>

            {/* Content */}
            <div className="p-4">
                {/* Event Loop Visualization */}
                <div className="relative flex items-center justify-center py-6">
                    {/* Circular loop */}
                    <div className="relative w-32 h-32">
                        {/* Background circle */}
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                            <circle
                                cx="50"
                                cy="50"
                                r="40"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                className="text-dark-border"
                            />
                            {/* Animated arc */}
                            <motion.circle
                                cx="50"
                                cy="50"
                                r="40"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                                className={phaseInfo.color}
                                strokeDasharray="251.2"
                                strokeDashoffset="188.4"
                                initial={{ rotate: 0 }}
                                animate={{ rotate: isActive ? 360 : 0 }}
                                transition={{
                                    duration: 2,
                                    repeat: isActive ? Infinity : 0,
                                    ease: 'linear'
                                }}
                                style={{ transformOrigin: '50px 50px' }}
                            />
                        </svg>

                        {/* Center indicator */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <motion.div
                                animate={{
                                    scale: isActive ? [1, 1.1, 1] : 1,
                                    opacity: isActive ? [0.5, 1, 0.5] : 0.3
                                }}
                                transition={{
                                    duration: 1.5,
                                    repeat: isActive ? Infinity : 0
                                }}
                                className={`w-4 h-4 rounded-full ${phaseInfo.bg}`}
                            />
                        </div>

                        {/* Arrow indicator */}
                        <motion.div
                            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1"
                            animate={{ rotate: isActive ? 360 : 0 }}
                            transition={{
                                duration: 2,
                                repeat: isActive ? Infinity : 0,
                                ease: 'linear'
                            }}
                            style={{ transformOrigin: '50% 68px' }}
                        >
                            <div className={`w-3 h-3 ${phaseInfo.bg} rotate-45`} />
                        </motion.div>
                    </div>
                </div>

                {/* Phase Label */}
                <div className="text-center">
                    <motion.div
                        key={phase}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-sm font-medium ${phaseInfo.color}`}
                    >
                        {phaseInfo.label}
                    </motion.div>
                </div>

                {/* Legend */}
                <div className="mt-4 pt-4 border-t border-dark-border grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <span className="text-dark-muted">Call Stack</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                        <span className="text-dark-muted">Microtasks</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-dark-muted">Tasks</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                        <span className="text-dark-muted">Web APIs</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
