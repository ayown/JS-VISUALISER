import type { Node } from 'acorn'

// Call Stack Frame
export interface CallFrame {
    id: string
    functionName: string
    args: unknown[]
    returnValue?: unknown
    contextId: string
    isAsync: boolean
    isSuspended: boolean
}

// Execution Context (Scope)
export interface ExecutionContext {
    id: string
    type: 'global' | 'function' | 'block'
    name: string
    parentId: string | null
    variables: Map<string, VariableInfo>
}

export interface VariableInfo {
    name: string
    value: unknown
    kind: 'var' | 'let' | 'const' | 'param'
    initialized: boolean
}

// Web API Operations
export interface WebAPIOperation {
    id: string
    type: 'setTimeout' | 'setInterval' | 'fetch' | 'promise'
    label: string
    delay: number
    elapsed: number
    callback: string // Stringified callback name/description
    startStep: number
}

// Task Queue Item
export interface Task {
    id: string
    source: string
    label: string
    callback: string
}

// Microtask Queue Item
export interface Microtask {
    id: string
    promiseId?: string
    type: 'then' | 'catch' | 'finally' | 'await'
    label: string
    callback: string
}

// Event Loop Phase
export type EventLoopPhase =
    | 'idle'
    | 'executing'
    | 'checkingMicrotasks'
    | 'runningMicrotask'
    | 'checkingTasks'
    | 'runningTask'
    | 'checkingWebAPIs'

// Console Output
export interface ConsoleOutput {
    type: 'log' | 'error' | 'warn' | 'info'
    args: unknown[]
    timestamp: number
}

// Step State - Complete snapshot at each execution step
export interface StepState {
    stepNumber: number
    description: string
    callStack: CallFrame[]
    executionContexts: ExecutionContext[]
    activeContextId: string
    webAPIs: WebAPIOperation[]
    taskQueue: Task[]
    microtaskQueue: Microtask[]
    currentLine: number
    currentNode: Node | null
    eventLoopPhase: EventLoopPhase
    consoleOutput: ConsoleOutput[]
    highlightedElements: HighlightedElement[]
}

// Highlighted Element for animation focus
export interface HighlightedElement {
    type: 'callStack' | 'variable' | 'webAPI' | 'task' | 'microtask' | 'eventLoop'
    id: string
    action: 'add' | 'remove' | 'update' | 'execute'
}

// Step Type for categorization
export type StepType =
    | 'variable_declaration'
    | 'variable_assignment'
    | 'function_declaration'
    | 'function_call'
    | 'function_return'
    | 'expression_evaluation'
    | 'condition_check'
    | 'loop_iteration'
    | 'webapi_call'
    | 'webapi_complete'
    | 'task_queue_add'
    | 'task_queue_execute'
    | 'microtask_queue_add'
    | 'microtask_queue_execute'
    | 'promise_created'
    | 'promise_resolved'
    | 'promise_rejected'
    | 'await_pause'
    | 'await_resume'
    | 'event_loop_tick'

// Utility function to create unique IDs
export function createId(): string {
    return Math.random().toString(36).substring(2, 9)
}

// Utility to serialize value for display
export function serializeValue(value: unknown): string {
    if (value === undefined) return 'undefined'
    if (value === null) return 'null'
    if (typeof value === 'function') return `[Function${value.name ? `: ${value.name}` : ''}]`
    if (typeof value === 'object') {
        // Handle our custom function representation
        const obj = value as Record<string, unknown>
        if (obj.type === 'function') {
            const name = obj.name as string || 'anonymous'
            return `[Function: ${name}]`
        }
        // Handle arrays
        if (Array.isArray(value)) {
            if (value.length === 0) return '[]'
            if (value.length <= 3) {
                return `[${value.map(v => serializeValue(v)).join(', ')}]`
            }
            return `[${value.slice(0, 3).map(v => serializeValue(v)).join(', ')}, ...]`
        }
        // Handle promise wrapper
        if ('__promiseId' in obj) {
            return `Promise {<${obj.value !== undefined ? 'fulfilled' : 'pending'}>}`
        }
        try {
            const str = JSON.stringify(value)
            if (str.length > 50) return str.substring(0, 47) + '...'
            return str
        } catch {
            return '[Object]'
        }
    }
    if (typeof value === 'string') return `"${value}"`
    return String(value)
}

// Clone execution context for immutable snapshots
export function cloneContext(ctx: ExecutionContext): ExecutionContext {
    return {
        ...ctx,
        variables: new Map(ctx.variables)
    }
}

// Clone all contexts
export function cloneContexts(contexts: ExecutionContext[]): ExecutionContext[] {
    return contexts.map(cloneContext)
}
