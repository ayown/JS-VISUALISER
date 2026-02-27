import { create } from 'zustand'
import type { StepState, ConsoleOutput } from '../engine/stepper/types'
import { parseCode } from '../engine/parser/AcornParser'
import { Interpreter } from '../engine/interpreter/Interpreter'

interface VisualizerState {
    // Code
    code: string
    setCode: (code: string) => void

    // Execution state
    isRunning: boolean
    steps: StepState[]
    currentStep: number
    error: string | null

    // Console
    consoleOutput: ConsoleOutput[]

    // Actions
    runCode: () => void
    nextStep: () => void
    prevStep: () => void
    goToStep: (step: number) => void
    reset: () => void

    // Speed control
    autoPlay: boolean
    playSpeed: number
    setAutoPlay: (autoPlay: boolean) => void
    setPlaySpeed: (speed: number) => void
}

const DEFAULT_CODE = `// Welcome to JS Visualizer!
// Try this example to see the event loop in action:

console.log('Start');

setTimeout(() => {
  console.log('Timeout callback');
}, 0);

Promise.resolve().then(() => {
  console.log('Promise callback');
});

console.log('End');

// Expected output:
// Start
// End
// Promise callback
// Timeout callback
`

export const useVisualizerStore = create<VisualizerState>((set, get) => ({
    // Initial state
    code: DEFAULT_CODE,
    isRunning: false,
    steps: [],
    currentStep: 0,
    error: null,
    consoleOutput: [],
    autoPlay: false,
    playSpeed: 1000,

    // Set code
    setCode: (code) => set({ code, error: null }),

    // Run code
    runCode: () => {
        const { code } = get()

        try {
            // Parse the code
            const ast = parseCode(code)

            // Create interpreter and execute
            const interpreter = new Interpreter(ast, code)
            const steps = interpreter.execute()

            if (steps.length === 0) {
                set({ error: 'No executable code found', isRunning: false })
                return
            }

            set({
                steps,
                currentStep: 0,
                isRunning: true,
                error: null,
                consoleOutput: steps[0]?.consoleOutput || []
            })
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown error occurred'
            set({ error: message, isRunning: false, steps: [], currentStep: 0 })
        }
    },

    // Next step
    nextStep: () => {
        const { currentStep, steps } = get()
        if (currentStep < steps.length - 1) {
            const newStep = currentStep + 1
            set({
                currentStep: newStep,
                consoleOutput: steps[newStep]?.consoleOutput || []
            })
        }
    },

    // Previous step
    prevStep: () => {
        const { currentStep, steps } = get()
        if (currentStep > 0) {
            const newStep = currentStep - 1
            set({
                currentStep: newStep,
                consoleOutput: steps[newStep]?.consoleOutput || []
            })
        }
    },

    // Go to specific step
    goToStep: (step) => {
        const { steps } = get()
        if (step >= 0 && step < steps.length) {
            set({
                currentStep: step,
                consoleOutput: steps[step]?.consoleOutput || []
            })
        }
    },

    // Reset
    reset: () => {
        set({
            isRunning: false,
            steps: [],
            currentStep: 0,
            error: null,
            consoleOutput: [],
            autoPlay: false
        })
    },

    // Auto play controls
    setAutoPlay: (autoPlay) => set({ autoPlay }),
    setPlaySpeed: (playSpeed) => set({ playSpeed })
}))

// Selector hooks for optimized re-renders
export const useCurrentStepState = () => {
    const steps = useVisualizerStore(state => state.steps)
    const currentStep = useVisualizerStore(state => state.currentStep)
    return steps[currentStep] || null
}

export const useCallStack = () => {
    const stepState = useCurrentStepState()
    return stepState?.callStack || []
}

export const useExecutionContexts = () => {
    const stepState = useCurrentStepState()
    return {
        contexts: stepState?.executionContexts || [],
        activeContextId: stepState?.activeContextId || ''
    }
}

export const useWebAPIs = () => {
    const stepState = useCurrentStepState()
    return stepState?.webAPIs || []
}

export const useTaskQueue = () => {
    const stepState = useCurrentStepState()
    return stepState?.taskQueue || []
}

export const useMicrotaskQueue = () => {
    const stepState = useCurrentStepState()
    return stepState?.microtaskQueue || []
}

export const useEventLoopPhase = () => {
    const stepState = useCurrentStepState()
    return stepState?.eventLoopPhase || 'idle'
}

export const useCurrentLine = () => {
    const stepState = useCurrentStepState()
    return stepState?.currentLine || 0
}

export const useHighlightedElements = () => {
    const stepState = useCurrentStepState()
    return stepState?.highlightedElements || []
}
