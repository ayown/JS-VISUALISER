import { AnimatedCard } from '../shared/AnimatedCard'
import { useCallStack } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'

export function CallStack() {
    const callStack = useCallStack()

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
    )

    return (
        <AnimatedCard
            title="Call Stack"
            icon={icon}
            accentColor="indigo"
            isEmpty={callStack.length === 0}
            emptyMessage="Call stack is empty"
        >
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
                <AnimatePresence mode="popLayout">
                    {/* Reverse to show top of stack first */}
                    {[...callStack].reverse().map((frame, index) => (
                        <motion.div
                            key={frame.id}
                            initial={{ opacity: 0, y: -20, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className={`relative px-3 py-2 rounded-lg border transition-all ${index === 0
                                ? 'bg-indigo-500/20 border-indigo-500/50 shadow-lg shadow-indigo-500/20'
                                : 'bg-dark-bg border-dark-border'
                                }`}
                        >
                            {/* Active indicator */}
                            {index === 0 && (
                                <motion.div
                                    className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-l-lg"
                                    layoutId="active-indicator"
                                />
                            )}

                            <div className="flex items-center justify-between">
                                <span className={`font-mono text-sm ${index === 0 ? 'text-indigo-300' : 'text-dark-text'
                                    }`}>
                                    {frame.functionName}()
                                </span>
                                {frame.isSuspended && (
                                    <span className="text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                                        suspended
                                    </span>
                                )}
                                {frame.isAsync && (
                                    <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded">
                                        async
                                    </span>
                                )}
                            </div>

                            {frame.args.length > 0 && (
                                <div className="mt-1 text-xs text-dark-muted font-mono">
                                    args: [{frame.args.map(a => JSON.stringify(a)).join(', ')}]
                                </div>
                            )}

                            {frame.returnValue !== undefined && (
                                <div className="mt-1 text-xs text-green-400 font-mono">
                                    return: {JSON.stringify(frame.returnValue)}
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </AnimatedCard>
    )
}
