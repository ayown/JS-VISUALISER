import { AnimatedCard } from '../shared/AnimatedCard'
import { useWebAPIs } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'

export function WebAPIs() {
    const webAPIs = useWebAPIs()

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
    )

    return (
        <AnimatedCard
            title="Web APIs"
            icon={icon}
            accentColor="amber"
            isEmpty={webAPIs.length === 0}
            emptyMessage="No pending Web API calls"
        >
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
                <AnimatePresence mode="popLayout">
                    {webAPIs.map((api) => {
                        const progress = api.delay > 0 ? (api.elapsed / api.delay) * 100 : 100

                        return (
                            <motion.div
                                key={api.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20, scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                className="px-3 py-2 bg-dark-bg rounded-lg border border-amber-500/30"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-mono text-sm text-amber-400">{api.type}</span>
                                    <span className="text-xs text-dark-muted">
                                        {api.elapsed}ms / {api.delay}ms
                                    </span>
                                </div>

                                <div className="text-xs text-dark-muted mb-2 font-mono truncate">
                                    {api.callback}
                                </div>

                                {/* Progress bar */}
                                <div className="h-1.5 bg-dark-border rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-amber-500 to-amber-400"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>
        </AnimatedCard>
    )
}
