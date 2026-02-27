import { AnimatedCard } from '../shared/AnimatedCard'
import { useExecutionContexts } from '../../store/visualizerStore'
import { AnimatePresence, motion } from 'framer-motion'
import { serializeValue } from '../../engine/stepper/types'

export function ExecutionContext() {
    const { contexts, activeContextId } = useExecutionContexts()

    // Find the active context and its parent chain
    const activeContext = contexts.find(c => c.id === activeContextId)

    const icon = (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
    )

    // Get all variables from active context and its parents
    const getAllVariables = () => {
        const vars: Array<{ name: string; value: unknown; kind: string; scope: string }> = []
        let currentId: string | null = activeContextId

        while (currentId) {
            const ctx = contexts.find(c => c.id === currentId)
            if (!ctx) break

            ctx.variables.forEach((varInfo, name) => {
                // Skip console and other built-ins
                if (name === 'console' || name === 'undefined') return

                vars.push({
                    name,
                    value: varInfo.value,
                    kind: varInfo.kind,
                    scope: ctx.name
                })
            })

            currentId = ctx.parentId
        }

        return vars
    }

    const variables = getAllVariables()

    return (
        <AnimatedCard
            title="Variables"
            icon={icon}
            accentColor="cyan"
            isEmpty={variables.length === 0}
            emptyMessage="No variables in scope"
            style={{ minHeight: '350px' }}
        >
            <div className="space-y-2 max-h-[250px] min-h-[150px] overflow-y-auto h-[180px]">
                {activeContext && (
                    <div className="text-xs text-dark-muted mb-3 pb-2 border-b border-dark-border">
                        Scope: <span className="text-cyan-400">{activeContext.name}</span>
                        {activeContext.type !== 'global' && (
                            <span className="text-dark-muted"> ({activeContext.type})</span>
                        )}
                    </div>
                )}

                <AnimatePresence mode="popLayout">
                    {variables.map((variable, index) => (
                        <motion.div
                            key={`${variable.scope}-${variable.name}`}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ delay: index * 0.03 }}
                            className="flex items-start justify-between gap-2 px-3 py-2 bg-dark-bg rounded-lg border border-dark-border"
                        >
                            <div className="flex items-center gap-2">
                                <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${variable.kind === 'const' ? 'bg-purple-500/20 text-purple-400' :
                                    variable.kind === 'let' ? 'bg-blue-500/20 text-blue-400' :
                                        variable.kind === 'param' ? 'bg-green-500/20 text-green-400' :
                                            'bg-amber-500/20 text-amber-400'
                                    }`}>
                                    {variable.kind}
                                </span>
                                <span className="font-mono text-sm text-dark-text">{variable.name}</span>
                            </div>
                            <span className="font-mono text-sm text-cyan-400 truncate max-w-[150px]" title={serializeValue(variable.value)}>
                                {serializeValue(variable.value)}
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </AnimatedCard>
    )
}
