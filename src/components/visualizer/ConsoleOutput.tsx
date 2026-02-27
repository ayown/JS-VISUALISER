import { AnimatedCard } from '../shared/AnimatedCard'
import { useVisualizerStore } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'

export function ConsoleOutput() {
    const { consoleOutput } = useVisualizerStore()

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    )

    const getTypeStyles = (type: string) => {
        switch (type) {
            case 'error': return 'text-red-400 bg-red-500/10'
            case 'warn': return 'text-amber-400 bg-amber-500/10'
            case 'info': return 'text-blue-400 bg-blue-500/10'
            default: return 'text-dark-text bg-transparent'
        }
    }

    return (
        <AnimatedCard
            title="Console"
            icon={icon}
            accentColor="rose"
            isEmpty={consoleOutput.length === 0}
            emptyMessage="Console output will appear here"
        >
            <div className="space-y-1 max-h-[200px] overflow-y-auto font-mono text-sm">
                <AnimatePresence mode="popLayout">
                    {consoleOutput.map((output, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: index * 0.02 }}
                            className={`px-2 py-1 rounded ${getTypeStyles(output.type)}`}
                        >
                            <span className="text-dark-muted mr-2">&gt;</span>
                            {output.args.map((arg, i) => (
                                <span key={i}>
                                    {typeof arg === 'string' ? arg : JSON.stringify(arg)}
                                    {i < output.args.length - 1 ? ' ' : ''}
                                </span>
                            ))}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </AnimatedCard>
    )
}
