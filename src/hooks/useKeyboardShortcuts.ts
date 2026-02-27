import { useEffect, useCallback } from 'react'
import { useVisualizerStore } from '../store/visualizerStore'

export function useKeyboardShortcuts() {
    const { isRunning, nextStep, prevStep, runCode, reset } = useVisualizerStore()

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        // Don't capture if typing in an input
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
            return
        }

        switch (e.key) {
            case 'ArrowRight':
                if (isRunning) {
                    e.preventDefault()
                    nextStep()
                }
                break
            case 'ArrowLeft':
                if (isRunning) {
                    e.preventDefault()
                    prevStep()
                }
                break
            case 'Enter':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault()
                    if (isRunning) {
                        reset()
                    } else {
                        runCode()
                    }
                }
                break
            case 'Escape':
                if (isRunning) {
                    e.preventDefault()
                    reset()
                }
                break
        }
    }, [isRunning, nextStep, prevStep, runCode, reset])

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleKeyDown])
}
