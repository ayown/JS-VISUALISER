import { AnimatedCard } from '../shared/AnimatedCard'
import { useMicrotaskQueue } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'

export function MicrotaskQueue() {
    const microtaskQueue = useMicrotaskQueue()

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
    )

    return (
        <AnimatedCard
            title="Microtask Queue"
            icon={icon}
            accentColor="purple"
            isEmpty={microtaskQueue.length === 0}
            emptyMessage="No microtasks in queue"
        >
            <div className="space-y-2 max-h-[150px] overflow-y-auto">
                <AnimatePresence mode="popLayout">
                    {microtaskQueue.map((task, index) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, y: -20, scale: 0.9 }}
                            transition={{
                                type: 'spring',
                                stiffness: 500,
                                damping: 30,
                                delay: index * 0.05
                            }}
                            className={`px-3 py-2 rounded-lg border ${index === 0
                                    ? 'bg-purple-500/20 border-purple-500/50'
                                    : 'bg-dark-bg border-dark-border'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-sm text-dark-text">{task.label}</span>
                                <span className={`text-xs px-2 py-0.5 rounded ${task.type === 'then' ? 'bg-green-500/20 text-green-400' :
                                        task.type === 'catch' ? 'bg-red-500/20 text-red-400' :
                                            task.type === 'finally' ? 'bg-blue-500/20 text-blue-400' :
                                                'bg-purple-500/20 text-purple-400'
                                    }`}>
                                    {task.type}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {microtaskQueue.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dark-border">
                    <div className="flex items-center gap-2 text-xs text-dark-muted">
                        <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                        High priority - executes before macrotasks
                    </div>
                </div>
            )}
        </AnimatedCard>
    )
}
