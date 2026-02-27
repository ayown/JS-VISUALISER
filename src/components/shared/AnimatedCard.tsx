import { motion, type HTMLMotionProps } from 'framer-motion'
import { type ReactNode } from 'react'

interface AnimatedCardProps extends HTMLMotionProps<'div'> {
    title: string
    children: ReactNode
    icon?: ReactNode
    accentColor?: string
    isEmpty?: boolean
    emptyMessage?: string
}

export function AnimatedCard({
    title,
    children,
    icon,
    accentColor = 'indigo',
    isEmpty = false,
    emptyMessage = 'Empty',
    ...motionProps
}: AnimatedCardProps) {
    const colorClasses: Record<string, { border: string; text: string; glow: string }> = {
        indigo: {
            border: 'border-indigo-500/30',
            text: 'text-indigo-400',
            glow: 'shadow-indigo-500/10'
        },
        cyan: {
            border: 'border-cyan-500/30',
            text: 'text-cyan-400',
            glow: 'shadow-cyan-500/10'
        },
        purple: {
            border: 'border-purple-500/30',
            text: 'text-purple-400',
            glow: 'shadow-purple-500/10'
        },
        amber: {
            border: 'border-amber-500/30',
            text: 'text-amber-400',
            glow: 'shadow-amber-500/10'
        },
        green: {
            border: 'border-green-500/30',
            text: 'text-green-400',
            glow: 'shadow-green-500/10'
        },
        rose: {
            border: 'border-rose-500/30',
            text: 'text-rose-400',
            glow: 'shadow-rose-500/10'
        }
    }

    const colors = colorClasses[accentColor] || colorClasses.indigo

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`bg-dark-surface border ${colors.border} rounded-xl overflow-hidden shadow-lg ${colors.glow}`}
            {...motionProps}
        >
            {/* Header */}
            <div className={`px-4 py-3 border-b border-dark-border/50 flex items-center gap-2`}>
                {icon && <span className={colors.text}>{icon}</span>}
                <h3 className={`text-sm font-semibold ${colors.text}`}>{title}</h3>
            </div>

            {/* Content */}
            <div className="p-6">
                {isEmpty ? (
                    <div className="text-center py-6 text-dark-muted text-sm">
                        {emptyMessage}
                    </div>
                ) : (
                    children
                )}
            </div>
        </motion.div>
    )
}

// Animated list item for stack/queue items
export function AnimatedListItem({
    children,
    index = 0,
    variant = 'default'
}: {
    children: ReactNode
    index?: number
    variant?: 'default' | 'highlight' | 'executing'
}) {
    const variantClasses = {
        default: 'bg-dark-bg border-dark-border',
        highlight: 'bg-indigo-500/10 border-indigo-500/30',
        executing: 'bg-green-500/10 border-green-500/30 animate-pulse'
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: index * 0.05 }}
            className={`px-3 py-2 rounded-lg border ${variantClasses[variant]} mb-2 last:mb-0`}
        >
            {children}
        </motion.div>
    )
}
