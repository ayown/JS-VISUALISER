import type { Program, Node } from 'acorn'
import { StepGenerator } from '../stepper/StepGenerator'
import type {
    StepState,
    ExecutionContext,
    CallFrame,
    WebAPIOperation,
    Task,
    Microtask,
    ConsoleOutput,
    EventLoopPhase
} from '../stepper/types'
import { createId } from '../stepper/types'

// Runtime value wrapper for tracking
interface RuntimeValue {
    value: unknown
    type: string
}

// Promise tracking
interface TrackedPromise {
    id: string
    state: 'pending' | 'fulfilled' | 'rejected'
    value?: unknown
    thenCallbacks: Array<{ id: string; callback: RuntimeValue }>
    catchCallbacks: Array<{ id: string; callback: RuntimeValue }>
    finallyCallbacks: Array<{ id: string; callback: RuntimeValue }>
}

export class Interpreter {
    private ast: Program
    private stepGenerator: StepGenerator
    private lines: string[]

    // Execution state
    private callStack: CallFrame[] = []
    private contexts: ExecutionContext[] = []
    private activeContextId: string = ''
    private globalContextId: string = ''

    // Async state
    private webAPIs: WebAPIOperation[] = []
    private taskQueue: Task[] = []
    private microtaskQueue: Microtask[] = []
    private eventLoopPhase: EventLoopPhase = 'idle'

    // Promise tracking
    private promises: Map<string, TrackedPromise> = new Map()

    // Console output
    private consoleOutput: ConsoleOutput[] = []

    // Step limit for safety
    private stepCount: number = 0
    private readonly MAX_STEPS = 10000

    constructor(ast: Program, code: string) {
        this.ast = ast
        this.lines = code.split('\n')
        this.stepGenerator = new StepGenerator()

        // Initialize global context
        this.globalContextId = createId()
        this.activeContextId = this.globalContextId
        this.contexts.push({
            id: this.globalContextId,
            type: 'global',
            name: 'Global',
            parentId: null,
            variables: new Map()
        })

        // Setup global environment
        this.setupGlobalEnvironment()
    }

    private setupGlobalEnvironment(): void {
        const globalCtx = this.getContext(this.globalContextId)!

        // console object
        globalCtx.variables.set('console', {
            name: 'console',
            value: { log: '[native function]', error: '[native function]', warn: '[native function]' },
            kind: 'const',
            initialized: true
        })

        // undefined and null
        globalCtx.variables.set('undefined', {
            name: 'undefined',
            value: undefined,
            kind: 'const',
            initialized: true
        })
    }

    private getContext(id: string): ExecutionContext | undefined {
        return this.contexts.find(c => c.id === id)
    }

    private getActiveContext(): ExecutionContext {
        return this.getContext(this.activeContextId)!
    }

    private recordStep(description: string, line?: number): void {
        if (this.stepCount++ > this.MAX_STEPS) {
            throw new Error('Execution limit exceeded (possible infinite loop)')
        }

        const step: StepState = {
            stepNumber: this.stepGenerator.getStepCount(),
            description,
            callStack: JSON.parse(JSON.stringify(this.callStack)),
            executionContexts: this.contexts.map(ctx => ({
                ...ctx,
                variables: new Map(ctx.variables)
            })),
            activeContextId: this.activeContextId,
            webAPIs: [...this.webAPIs],
            taskQueue: [...this.taskQueue],
            microtaskQueue: [...this.microtaskQueue],
            currentLine: line || 0,
            currentNode: null,
            eventLoopPhase: this.eventLoopPhase,
            consoleOutput: [...this.consoleOutput],
            highlightedElements: []
        }

        this.stepGenerator.addStep(step)
    }

    private getLineNumber(node: Node): number {
        return node.loc?.start.line || 0
    }

    execute(): StepState[] {
        // Initial step
        this.recordStep('Program start', 1)

        // Execute program body
        for (const statement of this.ast.body) {
            this.evaluateNode(statement)
        }

        // Process event loop until all async work is done
        this.processEventLoop()

        // Final step
        this.recordStep('Program complete', this.lines.length)

        return this.stepGenerator.getSteps()
    }

    private evaluateNode(node: Node): unknown {
        const line = this.getLineNumber(node)

        switch (node.type) {
            case 'VariableDeclaration':
                return this.evalVariableDeclaration(node as any, line)
            case 'FunctionDeclaration':
                return this.evalFunctionDeclaration(node as any, line)
            case 'ExpressionStatement':
                return this.evalExpressionStatement(node as any, line)
            case 'ReturnStatement':
                return this.evalReturnStatement(node as any, line)
            case 'IfStatement':
                return this.evalIfStatement(node as any, line)
            case 'WhileStatement':
                return this.evalWhileStatement(node as any, line)
            case 'ForStatement':
                return this.evalForStatement(node as any, line)
            case 'BlockStatement':
                return this.evalBlockStatement(node as any, line)
            default:
                return this.evaluateExpression(node)
        }
    }

    private evalVariableDeclaration(node: any, line: number): void {
        const kind = node.kind as 'var' | 'let' | 'const'

        for (const declarator of node.declarations) {
            const name = declarator.id.name
            const value = declarator.init ? this.evaluateExpression(declarator.init) : undefined

            const ctx = this.getActiveContext()
            ctx.variables.set(name, {
                name,
                value,
                kind,
                initialized: declarator.init !== null
            })

            const valueStr = value === undefined ? 'undefined' : JSON.stringify(value)
            this.recordStep(`Declare ${kind} ${name} = ${valueStr}`, line)
        }
    }

    private evalFunctionDeclaration(node: any, line: number): void {
        const name = node.id.name
        const ctx = this.getActiveContext()

        // Store function reference with closure info
        const funcValue = {
            type: 'function',
            name,
            params: node.params.map((p: any) => p.name),
            body: node.body,
            closureContextId: this.activeContextId
        }

        ctx.variables.set(name, {
            name,
            value: funcValue,
            kind: 'var',
            initialized: true
        })

        this.recordStep(`Declare function ${name}()`, line)
    }

    private evalExpressionStatement(node: any, _line: number): unknown {
        return this.evaluateExpression(node.expression)
    }

    private evalReturnStatement(node: any, line: number): unknown {
        const value = node.argument ? this.evaluateExpression(node.argument) : undefined
        this.recordStep(`Return ${JSON.stringify(value)}`, line)
        return { __return: true, value }
    }

    private evalIfStatement(node: any, line: number): unknown {
        const test = this.evaluateExpression(node.test)
        this.recordStep(`Check condition: ${test ? 'true' : 'false'}`, line)

        if (test) {
            return this.evaluateNode(node.consequent)
        } else if (node.alternate) {
            return this.evaluateNode(node.alternate)
        }
        return undefined
    }

    private evalWhileStatement(node: any, line: number): unknown {
        let iterations = 0
        const MAX_ITERATIONS = 1000

        while (this.evaluateExpression(node.test)) {
            if (iterations++ > MAX_ITERATIONS) {
                throw new Error('Loop iteration limit exceeded')
            }
            this.recordStep(`While loop iteration ${iterations}`, line)
            const result = this.evaluateNode(node.body)
            if (result && typeof result === 'object' && '__return' in result) {
                return result
            }
        }
        return undefined
    }

    private evalForStatement(node: any, line: number): unknown {
        // Initialize
        if (node.init) {
            if (node.init.type === 'VariableDeclaration') {
                this.evalVariableDeclaration(node.init, line)
            } else {
                this.evaluateExpression(node.init)
            }
        }

        let iterations = 0
        const MAX_ITERATIONS = 1000

        while (!node.test || this.evaluateExpression(node.test)) {
            if (iterations++ > MAX_ITERATIONS) {
                throw new Error('Loop iteration limit exceeded')
            }
            this.recordStep(`For loop iteration ${iterations}`, line)

            const result = this.evaluateNode(node.body)
            if (result && typeof result === 'object' && '__return' in result) {
                return result
            }

            if (node.update) {
                this.evaluateExpression(node.update)
            }
        }
        return undefined
    }

    private evalBlockStatement(node: any, _line: number): unknown {
        // Create block scope
        const blockCtxId = createId()
        this.contexts.push({
            id: blockCtxId,
            type: 'block',
            name: 'Block',
            parentId: this.activeContextId,
            variables: new Map()
        })

        const previousCtx = this.activeContextId
        this.activeContextId = blockCtxId

        let result: unknown = undefined
        for (const stmt of node.body) {
            result = this.evaluateNode(stmt)
            if (result && typeof result === 'object' && '__return' in result) {
                break
            }
        }

        // Restore context
        this.activeContextId = previousCtx

        return result
    }

    private evaluateExpression(node: Node): unknown {
        switch (node.type) {
            case 'Literal':
                return (node as any).value

            case 'Identifier':
                return this.lookupVariable((node as any).name)

            case 'BinaryExpression':
                return this.evalBinaryExpression(node as any)

            case 'LogicalExpression':
                return this.evalLogicalExpression(node as any)

            case 'UnaryExpression':
                return this.evalUnaryExpression(node as any)

            case 'AssignmentExpression':
                return this.evalAssignmentExpression(node as any)

            case 'UpdateExpression':
                return this.evalUpdateExpression(node as any)

            case 'CallExpression':
                return this.evalCallExpression(node as any)

            case 'MemberExpression':
                return this.evalMemberExpression(node as any)

            case 'ArrayExpression':
                return (node as any).elements.map((el: any) =>
                    el ? this.evaluateExpression(el) : undefined
                )

            case 'ObjectExpression':
                return this.evalObjectExpression(node as any)

            case 'ArrowFunctionExpression':
            case 'FunctionExpression':
                return this.evalFunctionExpression(node as any)

            case 'NewExpression':
                return this.evalNewExpression(node as any)

            case 'ConditionalExpression':
                return this.evaluateExpression((node as any).test)
                    ? this.evaluateExpression((node as any).consequent)
                    : this.evaluateExpression((node as any).alternate)

            case 'TemplateLiteral':
                return this.evalTemplateLiteral(node as any)

            case 'AwaitExpression':
                return this.evalAwaitExpression(node as any)

            default:
                return undefined
        }
    }

    private lookupVariable(name: string): unknown {
        let ctxId: string | null = this.activeContextId

        while (ctxId) {
            const ctx = this.getContext(ctxId)
            if (!ctx) break

            if (ctx.variables.has(name)) {
                return ctx.variables.get(name)!.value
            }
            ctxId = ctx.parentId
        }

        // Check if it's a built-in
        if (name === 'console') return { log: () => { }, error: () => { }, warn: () => { } }
        if (name === 'Promise') return Promise
        if (name === 'setTimeout') return setTimeout
        if (name === 'setInterval') return setInterval
        if (name === 'undefined') return undefined
        if (name === 'null') return null
        if (name === 'true') return true
        if (name === 'false') return false

        return undefined
    }

    private setVariable(name: string, value: unknown): void {
        let ctxId: string | null = this.activeContextId

        while (ctxId) {
            const ctx = this.getContext(ctxId)
            if (!ctx) break

            if (ctx.variables.has(name)) {
                const varInfo = ctx.variables.get(name)!
                if (varInfo.kind === 'const') {
                    throw new Error(`Assignment to constant variable: ${name}`)
                }
                ctx.variables.set(name, { ...varInfo, value, initialized: true })
                return
            }
            ctxId = ctx.parentId
        }

        // Create in current context
        const ctx = this.getActiveContext()
        ctx.variables.set(name, {
            name,
            value,
            kind: 'var',
            initialized: true
        })
    }

    private evalBinaryExpression(node: any): unknown {
        const left = this.evaluateExpression(node.left) as any
        const right = this.evaluateExpression(node.right) as any

        switch (node.operator) {
            case '+': return left + right
            case '-': return left - right
            case '*': return left * right
            case '/': return left / right
            case '%': return left % right
            case '**': return left ** right
            case '==': return left == right
            case '!=': return left != right
            case '===': return left === right
            case '!==': return left !== right
            case '<': return left < right
            case '>': return left > right
            case '<=': return left <= right
            case '>=': return left >= right
            case '&': return left & right
            case '|': return left | right
            case '^': return left ^ right
            case '<<': return left << right
            case '>>': return left >> right
            case '>>>': return left >>> right
            default: return undefined
        }
    }

    private evalLogicalExpression(node: any): unknown {
        const left = this.evaluateExpression(node.left)

        switch (node.operator) {
            case '&&': return left ? this.evaluateExpression(node.right) : left
            case '||': return left ? left : this.evaluateExpression(node.right)
            case '??': return left !== null && left !== undefined ? left : this.evaluateExpression(node.right)
            default: return undefined
        }
    }

    private evalUnaryExpression(node: any): unknown {
        const arg = this.evaluateExpression(node.argument) as any

        switch (node.operator) {
            case '!': return !arg
            case '-': return -arg
            case '+': return +arg
            case '~': return ~arg
            case 'typeof': return typeof arg
            case 'void': return undefined
            default: return undefined
        }
    }

    private evalAssignmentExpression(node: any): unknown {
        const name = node.left.type === 'Identifier' ? node.left.name : null
        if (!name) return undefined

        let value: unknown
        const currentValue = this.lookupVariable(name) as any
        const rightValue = this.evaluateExpression(node.right) as any

        switch (node.operator) {
            case '=': value = rightValue; break
            case '+=': value = currentValue + rightValue; break
            case '-=': value = currentValue - rightValue; break
            case '*=': value = currentValue * rightValue; break
            case '/=': value = currentValue / rightValue; break
            case '%=': value = currentValue % rightValue; break
            default: value = rightValue
        }

        this.setVariable(name, value)
        const line = this.getLineNumber(node)
        this.recordStep(`Assign ${name} = ${JSON.stringify(value)}`, line)

        return value
    }

    private evalUpdateExpression(node: any): unknown {
        const name = node.argument.name
        const currentValue = this.lookupVariable(name) as number
        const newValue = node.operator === '++' ? currentValue + 1 : currentValue - 1

        this.setVariable(name, newValue)

        return node.prefix ? newValue : currentValue
    }

    private evalCallExpression(node: any): unknown {
        const line = this.getLineNumber(node)

        // Handle member expressions (console.log, promise.then, etc.)
        if (node.callee.type === 'MemberExpression') {
            return this.evalMethodCall(node, line)
        }

        const funcName = node.callee.name
        const args = node.arguments.map((arg: any) => this.evaluateExpression(arg))

        // Handle built-in functions
        if (funcName === 'setTimeout') {
            return this.handleSetTimeout(args, line)
        }
        if (funcName === 'setInterval') {
            return this.handleSetInterval(args, line)
        }

        // Get function from context
        const func = this.lookupVariable(funcName) as any
        if (!func || typeof func !== 'object' || func.type !== 'function') {
            this.recordStep(`Call ${funcName}(${args.map((a: unknown) => JSON.stringify(a)).join(', ')})`, line)
            return undefined
        }

        return this.callFunction(func, args, funcName, line)
    }

    private evalMethodCall(node: any, line: number): unknown {
        const obj = this.evaluateExpression(node.callee.object)
        const method = node.callee.property.name
        const args = node.arguments.map((arg: any) => this.evaluateExpression(arg))

        // Handle console methods
        if (node.callee.object.name === 'console') {
            return this.handleConsoleMethod(method, args, line)
        }

        // Handle Promise methods
        if (node.callee.object.name === 'Promise') {
            return this.handlePromiseStaticMethod(method, args, line)
        }

        // Handle promise instance methods (.then, .catch, .finally)
        if (obj && typeof obj === 'object' && '__promiseId' in (obj as any)) {
            return this.handlePromiseInstanceMethod(obj as any, method, args, line)
        }

        // Handle array methods
        if (Array.isArray(obj)) {
            return this.handleArrayMethod(obj, method, args, line)
        }

        this.recordStep(`Call ${method}()`, line)
        return undefined
    }

    private handleConsoleMethod(method: string, args: unknown[], line: number): void {
        const output: ConsoleOutput = {
            type: method as 'log' | 'error' | 'warn' | 'info',
            args,
            timestamp: Date.now()
        }
        this.consoleOutput.push(output)

        const argsStr = args.map(a =>
            typeof a === 'string' ? a : JSON.stringify(a)
        ).join(' ')

        this.recordStep(`console.${method}(${argsStr})`, line)
    }

    private handleSetTimeout(args: unknown[], line: number): string {
        const [callback, delay = 0] = args
        const id = createId()

        const callbackStr = typeof callback === 'object' && callback !== null && 'name' in callback
            ? (callback as any).name || 'anonymous'
            : 'callback'

        const webAPI: WebAPIOperation = {
            id,
            type: 'setTimeout',
            label: `setTimeout(${callbackStr}, ${delay})`,
            delay: delay as number,
            elapsed: 0,
            callback: callbackStr,
            startStep: this.stepGenerator.getStepCount()
        }

        this.webAPIs.push(webAPI)
        this.recordStep(`setTimeout() called - callback scheduled after ${delay}ms`, line)

        // Store callback for later execution
        const task: Task = {
            id,
            source: 'setTimeout',
            label: `Timeout callback`,
            callback: callbackStr
        }

        // Schedule: will be moved to task queue when "timer completes"
        this.scheduledTimers.set(id, { callback, delay: delay as number, task })

        return id
    }

    private scheduledTimers: Map<string, { callback: unknown; delay: number; task: Task }> = new Map()

    private handleSetInterval(args: unknown[], line: number): string {
        const [_callback, delay = 0] = args
        const id = createId()

        this.recordStep(`setInterval() called - repeating every ${delay}ms`, line)

        return id
    }

    private handlePromiseStaticMethod(method: string, args: unknown[], line: number): unknown {
        if (method === 'resolve') {
            const id = createId()
            const promise: TrackedPromise = {
                id,
                state: 'fulfilled',
                value: args[0],
                thenCallbacks: [],
                catchCallbacks: [],
                finallyCallbacks: []
            }
            this.promises.set(id, promise)
            this.recordStep(`Promise.resolve(${JSON.stringify(args[0])})`, line)

            return { __promiseId: id, value: args[0] }
        }

        if (method === 'reject') {
            const id = createId()
            const promise: TrackedPromise = {
                id,
                state: 'rejected',
                value: args[0],
                thenCallbacks: [],
                catchCallbacks: [],
                finallyCallbacks: []
            }
            this.promises.set(id, promise)
            this.recordStep(`Promise.reject(${JSON.stringify(args[0])})`, line)

            return { __promiseId: id, value: args[0] }
        }

        return undefined
    }

    private handlePromiseInstanceMethod(
        promiseObj: { __promiseId: string; value: unknown },
        method: string,
        args: unknown[],
        line: number
    ): unknown {
        const promise = this.promises.get(promiseObj.__promiseId)
        if (!promise) return promiseObj

        const callback = args[0]
        const callbackId = createId()
        const callbackStr = typeof callback === 'object' && callback !== null && 'name' in callback
            ? (callback as any).name || 'anonymous'
            : 'callback'

        if (method === 'then') {
            promise.thenCallbacks.push({ id: callbackId, callback: callback as RuntimeValue })

            // If promise is already fulfilled, queue microtask
            if (promise.state === 'fulfilled') {
                const microtask: Microtask = {
                    id: callbackId,
                    promiseId: promise.id,
                    type: 'then',
                    label: `.then(${callbackStr})`,
                    callback: callbackStr
                }
                this.microtaskQueue.push(microtask)
                this.recordStep(`Promise.then() - callback queued to microtask queue`, line)
            } else {
                this.recordStep(`Promise.then() - callback registered`, line)
            }

            // Return a new promise for chaining
            const newId = createId()
            const newPromise: TrackedPromise = {
                id: newId,
                state: 'pending',
                thenCallbacks: [],
                catchCallbacks: [],
                finallyCallbacks: []
            }
            this.promises.set(newId, newPromise)

            return { __promiseId: newId }
        }

        if (method === 'catch') {
            promise.catchCallbacks.push({ id: callbackId, callback: callback as RuntimeValue })

            if (promise.state === 'rejected') {
                const microtask: Microtask = {
                    id: callbackId,
                    promiseId: promise.id,
                    type: 'catch',
                    label: `.catch(${callbackStr})`,
                    callback: callbackStr
                }
                this.microtaskQueue.push(microtask)
                this.recordStep(`Promise.catch() - callback queued to microtask queue`, line)
            } else {
                this.recordStep(`Promise.catch() - callback registered`, line)
            }

            return promiseObj
        }

        if (method === 'finally') {
            promise.finallyCallbacks.push({ id: callbackId, callback: callback as RuntimeValue })

            if (promise.state !== 'pending') {
                const microtask: Microtask = {
                    id: callbackId,
                    promiseId: promise.id,
                    type: 'finally',
                    label: `.finally(${callbackStr})`,
                    callback: callbackStr
                }
                this.microtaskQueue.push(microtask)
                this.recordStep(`Promise.finally() - callback queued`, line)
            }

            return promiseObj
        }

        return promiseObj
    }

    private handleArrayMethod(arr: unknown[], method: string, args: unknown[], line: number): unknown {
        this.recordStep(`Array.${method}() called`, line)

        switch (method) {
            case 'push': return arr.push(...args)
            case 'pop': return arr.pop()
            case 'shift': return arr.shift()
            case 'unshift': return arr.unshift(...args)
            case 'slice': return arr.slice(args[0] as number, args[1] as number)
            case 'map': {
                const callback = args[0] as any
                if (callback?.type === 'function') {
                    return arr.map((item, index) => {
                        return this.callFunction(callback, [item, index, arr], 'map callback', line)
                    })
                }
                return arr
            }
            case 'filter': {
                const callback = args[0] as any
                if (callback?.type === 'function') {
                    return arr.filter((item, index) => {
                        return this.callFunction(callback, [item, index, arr], 'filter callback', line)
                    })
                }
                return arr
            }
            case 'forEach': {
                const callback = args[0] as any
                if (callback?.type === 'function') {
                    arr.forEach((item, index) => {
                        this.callFunction(callback, [item, index, arr], 'forEach callback', line)
                    })
                }
                return undefined
            }
            case 'reduce': {
                const callback = args[0] as any
                let acc = args[1]
                if (callback?.type === 'function') {
                    for (let i = 0; i < arr.length; i++) {
                        acc = this.callFunction(callback, [acc, arr[i], i, arr], 'reduce callback', line)
                    }
                }
                return acc
            }
            case 'join': return arr.join(args[0] as string)
            case 'includes': return arr.includes(args[0])
            case 'indexOf': return arr.indexOf(args[0])
            case 'length': return arr.length
            default: return undefined
        }
    }

    private callFunction(func: any, args: unknown[], name: string, line: number): unknown {
        // Create new execution context
        const funcCtxId = createId()
        this.contexts.push({
            id: funcCtxId,
            type: 'function',
            name: func.name || name,
            parentId: func.closureContextId || this.globalContextId,
            variables: new Map()
        })

        // Push to call stack
        const frame: CallFrame = {
            id: createId(),
            functionName: func.name || name,
            args,
            contextId: funcCtxId,
            isAsync: false,
            isSuspended: false
        }
        this.callStack.push(frame)

        // Bind parameters
        const funcCtx = this.getContext(funcCtxId)!
        func.params.forEach((param: string, index: number) => {
            funcCtx.variables.set(param, {
                name: param,
                value: args[index],
                kind: 'param',
                initialized: true
            })
        })

        const previousCtx = this.activeContextId
        this.activeContextId = funcCtxId

        this.recordStep(`Call ${func.name || name}(${args.map(a => JSON.stringify(a)).join(', ')})`, line)

        // Execute function body
        let result: unknown = undefined
        if (func.body.type === 'BlockStatement') {
            for (const stmt of func.body.body) {
                result = this.evaluateNode(stmt)
                if (result && typeof result === 'object' && '__return' in result) {
                    result = (result as any).value
                    break
                }
            }
        } else {
            // Arrow function with expression body
            result = this.evaluateExpression(func.body)
        }

        // Pop from call stack
        this.callStack.pop()
        this.activeContextId = previousCtx

        // Update frame with return value
        frame.returnValue = result

        this.recordStep(`Return from ${func.name || name}: ${JSON.stringify(result)}`, line)

        return result
    }

    private evalMemberExpression(node: any): unknown {
        const obj = this.evaluateExpression(node.object) as any

        if (node.computed) {
            const prop = this.evaluateExpression(node.property)
            return obj?.[prop as any]
        }

        return obj?.[node.property.name]
    }

    private evalObjectExpression(node: any): object {
        const obj: Record<string, unknown> = {}

        for (const prop of node.properties) {
            const key = prop.key.name || prop.key.value
            const value = this.evaluateExpression(prop.value)
            obj[key] = value
        }

        return obj
    }

    private evalFunctionExpression(node: any): object {
        return {
            type: 'function',
            name: node.id?.name || 'anonymous',
            params: node.params.map((p: any) => p.name),
            body: node.body,
            closureContextId: this.activeContextId,
            isAsync: node.async || false
        }
    }

    private evalNewExpression(node: any): unknown {
        const line = this.getLineNumber(node)
        const constructorName = node.callee.name
        const args = node.arguments.map((arg: any) => this.evaluateExpression(arg))

        if (constructorName === 'Promise') {
            return this.handleNewPromise(args, line)
        }

        this.recordStep(`new ${constructorName}()`, line)
        return {}
    }

    private handleNewPromise(args: unknown[], line: number): unknown {
        const executor = args[0] as any
        const id = createId()

        const promise: TrackedPromise = {
            id,
            state: 'pending',
            thenCallbacks: [],
            catchCallbacks: [],
            finallyCallbacks: []
        }
        this.promises.set(id, promise)

        this.recordStep(`new Promise() - executor running`, line)

        // Create resolve and reject functions
        let resolvedValue: unknown

        const resolve = (value: unknown) => {
            if (promise.state !== 'pending') return
            promise.state = 'fulfilled'
            promise.value = value
            resolvedValue = value

            // Queue all .then callbacks
            for (const { id: cbId } of promise.thenCallbacks) {
                const microtask: Microtask = {
                    id: cbId,
                    promiseId: promise.id,
                    type: 'then',
                    label: `.then() callback`,
                    callback: 'then callback'
                }
                this.microtaskQueue.push(microtask)
            }

            this.recordStep(`Promise resolved with: ${JSON.stringify(value)}`, line)
        }

        const reject = (reason: unknown) => {
            if (promise.state !== 'pending') return
            promise.state = 'rejected'
            promise.value = reason

            // Queue .catch callbacks
            for (const { id: cbId } of promise.catchCallbacks) {
                const microtask: Microtask = {
                    id: cbId,
                    promiseId: promise.id,
                    type: 'catch',
                    label: `.catch() callback`,
                    callback: 'catch callback'
                }
                this.microtaskQueue.push(microtask)
            }

            this.recordStep(`Promise rejected with: ${JSON.stringify(reason)}`, line)
        }

        // Execute the executor synchronously
        if (executor && executor.type === 'function') {
            // Create a special context for executor
            const executorCtxId = createId()
            this.contexts.push({
                id: executorCtxId,
                type: 'function',
                name: 'Promise executor',
                parentId: this.activeContextId,
                variables: new Map([
                    ['resolve', { name: 'resolve', value: { __native: 'resolve' }, kind: 'param' as const, initialized: true }],
                    ['reject', { name: 'reject', value: { __native: 'reject' }, kind: 'param' as const, initialized: true }]
                ])
            })

            const frame: CallFrame = {
                id: createId(),
                functionName: 'Promise executor',
                args: [],
                contextId: executorCtxId,
                isAsync: false,
                isSuspended: false
            }
            this.callStack.push(frame)

            const previousCtx = this.activeContextId
            this.activeContextId = executorCtxId

            // Execute executor body
            if (executor.body.type === 'BlockStatement') {
                for (const stmt of executor.body.body) {
                    // Check for resolve/reject calls
                    if (stmt.type === 'ExpressionStatement' &&
                        stmt.expression.type === 'CallExpression') {
                        const callee = stmt.expression.callee
                        if (callee.type === 'Identifier') {
                            if (callee.name === 'resolve') {
                                const arg = stmt.expression.arguments[0]
                                const value = arg ? this.evaluateExpression(arg) : undefined
                                resolve(value)
                            } else if (callee.name === 'reject') {
                                const arg = stmt.expression.arguments[0]
                                const value = arg ? this.evaluateExpression(arg) : undefined
                                reject(value)
                            } else {
                                this.evaluateNode(stmt)
                            }
                        } else {
                            this.evaluateNode(stmt)
                        }
                    } else {
                        this.evaluateNode(stmt)
                    }
                }
            }

            this.callStack.pop()
            this.activeContextId = previousCtx
        }

        return { __promiseId: id, value: resolvedValue }
    }

    private evalTemplateLiteral(node: any): string {
        let result = ''

        for (let i = 0; i < node.quasis.length; i++) {
            result += node.quasis[i].value.cooked
            if (i < node.expressions.length) {
                result += String(this.evaluateExpression(node.expressions[i]))
            }
        }

        return result
    }

    private evalAwaitExpression(node: any): unknown {
        const line = this.getLineNumber(node)
        const promiseResult = this.evaluateExpression(node.argument) as any

        if (promiseResult && typeof promiseResult === 'object' && '__promiseId' in promiseResult) {
            const promise = this.promises.get(promiseResult.__promiseId)
            if (promise && promise.state === 'fulfilled') {
                this.recordStep(`await resolved: ${JSON.stringify(promise.value)}`, line)
                return promise.value
            }
        }

        this.recordStep(`await expression`, line)
        return promiseResult?.value
    }

    private processEventLoop(): void {
        let iterations = 0
        const MAX_ITERATIONS = 100

        while (
            (this.microtaskQueue.length > 0 ||
                this.taskQueue.length > 0 ||
                this.scheduledTimers.size > 0) &&
            iterations++ < MAX_ITERATIONS
        ) {
            // Process all microtasks first
            while (this.microtaskQueue.length > 0) {
                this.eventLoopPhase = 'runningMicrotask'
                const microtask = this.microtaskQueue.shift()!
                this.recordStep(`Event Loop: Execute microtask - ${microtask.label}`, 0)

                // Execute the microtask callback
                const promise = this.promises.get(microtask.promiseId || '')
                if (promise) {
                    const callback = promise.thenCallbacks.find(cb => cb.id === microtask.id)?.callback as any
                    if (callback && callback.type === 'function') {
                        this.callFunction(callback, [promise.value], microtask.callback, 0)

                        // If this was part of a chain, resolve the next promise
                        // This is simplified - a full implementation would track promise chains
                    }
                }
            }

            // Move completed timers to task queue
            this.eventLoopPhase = 'checkingWebAPIs'
            for (const [id, timer] of this.scheduledTimers) {
                // Simulate time passing
                const webAPI = this.webAPIs.find(w => w.id === id)
                if (webAPI) {
                    webAPI.elapsed = webAPI.delay // Timer "completes"
                }

                this.recordStep(`Event Loop: Timer completed - moving to task queue`, 0)
                this.taskQueue.push(timer.task)
                this.webAPIs = this.webAPIs.filter(w => w.id !== id)
                this.scheduledTimers.delete(id)
            }

            // Process one task from task queue
            if (this.taskQueue.length > 0) {
                this.eventLoopPhase = 'runningTask'
                const task = this.taskQueue.shift()!
                this.recordStep(`Event Loop: Execute task - ${task.label}`, 0)

                // Execute the task callback
                // This would need access to the actual callback function
                // For visualization, we show it was executed
            }

            this.eventLoopPhase = 'idle'
        }
    }
}
