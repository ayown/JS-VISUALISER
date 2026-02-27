import { AnimatedCard } from '../shared/AnimatedCard'
import { useTaskQueue } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'

export function TaskQueue() {
    const taskQueue = useTaskQueue()

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
    )

    return (
        <AnimatedCard
            title="Task Queue (Macrotasks)"
            icon={icon}
            accentColor="green"
            isEmpty={taskQueue.length === 0}
            emptyMessage="No tasks in queue"
        >
            <div className="space-y-2 max-h-[150px] overflow-y-auto">
                <AnimatePresence mode="popLayout">
                    {taskQueue.map((task, index) => (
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
                                    ? 'bg-green-500/20 border-green-500/50'
                                    : 'bg-dark-bg border-dark-border'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-sm text-dark-text">{task.label}</span>
                                <span className="text-xs text-dark-muted bg-dark-border px-2 py-0.5 rounded">
                                    {task.source}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {taskQueue.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dark-border">
                    <div className="flex items-center gap-2 text-xs text-dark-muted">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        First task will execute after microtasks
                    </div>
                </div>
            )}
        </AnimatedCard>
    )
}
