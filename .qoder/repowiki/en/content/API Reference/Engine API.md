# Engine API

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive API documentation for the JavaScript execution engine components. The engine consists of three primary modules: the JavaScript parser using Acorn, the execution interpreter, and the step generator for visualization. These components work together to parse JavaScript code, execute it in a controlled environment, and generate step-by-step execution traces suitable for educational visualization.

The engine supports modern JavaScript features including ES2022 syntax, async/await, Promises, and Web API simulation. It maintains detailed execution state including call stacks, execution contexts, variable scopes, and asynchronous operation queues.

## Project Structure
The engine is organized into three main modules with clear separation of concerns:

```mermaid
graph TB
subgraph "Engine Modules"
Parser[Parser Module<br/>AcornParser.ts]
Interpreter[Interpreter Module<br/>Interpreter.ts]
Stepper[Stepper Module<br/>StepGenerator.ts + types.ts]
end
subgraph "External Dependencies"
Acorn[Acorn Parser]
React[React Components]
end
Parser --> Interpreter
Interpreter --> Stepper
Interpreter -.-> Acorn
Stepper --> React
Parser -.-> Acorn
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L15)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L15)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Core Components

### Parser Module
The parser module provides JavaScript code parsing capabilities using the Acorn library. It offers both synchronous and error-handling variants for robust integration.

**Key Features:**
- ES2022 syntax support with modern JavaScript features
- Location tracking for precise error reporting
- Comprehensive error handling with meaningful messages
- Dual API design for different use cases

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)

### Interpreter Module
The interpreter executes parsed JavaScript code in a controlled environment designed for visualization. It maintains execution state, handles asynchronous operations, and generates detailed execution traces.

**Key Features:**
- Full JavaScript language support including modern features
- Execution context management with lexical scoping
- Promise and async/await handling
- Web API simulation (setTimeout, setInterval)
- Comprehensive step-by-step execution tracing

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L76)

### Stepper Module
The stepper module manages execution state snapshots and provides utilities for step-based visualization. It maintains the complete execution state at each step for educational purposes.

**Key Features:**
- Immutable step state snapshots
- Execution context cloning for safe state management
- Unique ID generation for all runtime objects
- Serialization utilities for display-friendly values

**Section sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L175)

## Architecture Overview

```mermaid
sequenceDiagram
participant Client as "Client Code"
participant Parser as "AcornParser"
participant Interpreter as "Interpreter"
participant Generator as "StepGenerator"
participant Types as "Types"
Client->>Parser : parseCode(code)
Parser-->>Client : Program AST
Client->>Interpreter : new Interpreter(ast, code)
Interpreter->>Generator : new StepGenerator()
Interpreter->>Interpreter : setupGlobalEnvironment()
Client->>Interpreter : execute()
Interpreter->>Interpreter : evaluateNode(statement)
Interpreter->>Generator : recordStep(step)
Interpreter->>Interpreter : processEventLoop()
Interpreter-->>Client : StepState[]
Note over Interpreter,Generator : Each execution step captured as immutable snapshot
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

The architecture follows a clean separation of concerns:
1. **Parsing Layer**: Converts source code to AST using Acorn
2. **Execution Layer**: Interprets AST nodes and maintains execution state
3. **Visualization Layer**: Captures and manages execution snapshots

## Detailed Component Analysis

### AcornParser API

The AcornParser module provides two primary functions for JavaScript code parsing:

#### parseCode Function
```typescript
function parseCode(code: string): Program
```

**Parameters:**
- `code: string` - JavaScript source code to parse

**Returns:**
- `Program` - Acorn AST representing the parsed code

**Throws:**
- `Error` - With "Syntax Error:" prefix for invalid JavaScript code

**Usage Pattern:**
```typescript
const ast = parseCode("console.log('Hello World')");
```

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)

#### tryParse Function
```typescript
function tryParse(code: string): ParseResult | ParseError
```

**Parameters:**
- `code: string` - JavaScript source code to parse

**Returns:**
- `ParseResult | ParseError` - Union type with either successful parse result or error information

**Structure:**
```typescript
interface ParseResult {
    ast: Program;
    error: null;
}

interface ParseError {
    ast: null;
    error: string;
}
```

**Usage Pattern:**
```typescript
const result = tryParse("invalid code");
if (result.error) {
    console.error("Parse failed:", result.error);
} else {
    const ast = result.ast;
}
```

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L33-L41)

### Interpreter Class API

The Interpreter class is the core execution engine with comprehensive JavaScript language support.

#### Constructor
```typescript
constructor(ast: Program, code: string)
```

**Parameters:**
- `ast: Program` - Parsed Abstract Syntax Tree from Acorn
- `code: string` - Original source code for line tracking

**Initialization Process:**
1. Stores AST and splits code into lines
2. Creates StepGenerator instance
3. Initializes global execution context
4. Sets up built-in environment (console, undefined, etc.)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L76)

#### execute Method
```typescript
execute(): StepState[]
```

**Returns:**
- `StepState[]` - Array of execution steps with complete state snapshots

**Execution Flow:**
1. Records initial step ("Program start")
2. Executes each AST statement via `evaluateNode`
3. Processes event loop for async operations
4. Records final step ("Program complete")
5. Returns all captured steps

**Error Handling:**
- Throws "Execution limit exceeded" after 10,000 steps
- Throws "Loop iteration limit exceeded" after 1,000 iterations
- Propagates syntax errors from parser

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

#### Internal Evaluation Methods

##### Statement-Level Evaluators
The interpreter supports comprehensive JavaScript statements:

**Variable Declarations:**
```typescript
private evalVariableDeclaration(node: any, line: number): void
```
- Handles `var`, `let`, and `const` declarations
- Creates variable entries in current execution context
- Records step with declaration information

**Function Declarations:**
```typescript
private evalFunctionDeclaration(node: any, line: number): void
```
- Creates function objects with closure context
- Stores function references with parameter information
- Records function declaration steps

**Control Flow Statements:**
```typescript
private evalIfStatement(node: any, line: number): unknown
private evalWhileStatement(node: any, line: number): unknown
private evalForStatement(node: any, line: number): unknown
private evalBlockStatement(node: any, _line: number): unknown
```

**Expression Statements:**
```typescript
private evalExpressionStatement(node: any, _line: number): unknown
```
- Evaluates expressions and discards results (except for side effects)

**Return Statements:**
```typescript
private evalReturnStatement(node: any, line: number): unknown
```
- Supports early function returns with value capture

##### Expression-Level Evaluators
The interpreter handles a comprehensive set of JavaScript expressions:

**Literals and Identifiers:**
```typescript
private evaluateExpression(node: Node): unknown
```
- Literal values (numbers, strings, booleans, null, undefined)
- Variable lookups with lexical scoping
- Member expressions (dot notation and bracket access)

**Operators:**
```typescript
private evalBinaryExpression(node: any): unknown
private evalLogicalExpression(node: any): unknown
private evalUnaryExpression(node: any): unknown
private evalAssignmentExpression(node: any): unknown
private evalUpdateExpression(node: any): unknown
```

**Function Calls:**
```typescript
private evalCallExpression(node: any): unknown
private evalMethodCall(node: any, line: number): unknown
```
- Regular function calls
- Method invocations (console.log, array methods, etc.)
- Built-in function handling (setTimeout, setInterval)

**Object and Array Expressions:**
```typescript
private evalObjectExpression(node: any): object
private evalFunctionExpression(node: any): object
```

**Advanced Expressions:**
```typescript
private evalNewExpression(node: any): unknown
private evalTemplateLiteral(node: any): string
private evalAwaitExpression(node: any): unknown
```

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L379)

#### Promise and Async Handling

The interpreter provides comprehensive async/await support:

**Promise Creation:**
```typescript
private handleNewPromise(args: unknown[], line: number): unknown
```
- Executes Promise executor functions
- Tracks promise state transitions
- Queues then/catch callbacks as microtasks

**Promise Static Methods:**
```typescript
private handlePromiseStaticMethod(method: string, args: unknown[], line: number): unknown
```
- Promise.resolve() creates fulfilled promises
- Promise.reject() creates rejected promises

**Promise Instance Methods:**
```typescript
private handlePromiseInstanceMethod(
    promiseObj: { __promiseId: string; value: unknown },
    method: string,
    args: unknown[],
    line: number
): unknown
```
- .then() registers callbacks and queues microtasks
- .catch() registers error handlers
- .finally() registers cleanup callbacks

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)

#### Event Loop Processing

```typescript
private processEventLoop(): void
```

**Processing Order:**
1. Execute all pending microtasks
2. Move completed timers to task queue
3. Execute one task from task queue
4. Repeat until all queues are empty

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

### StepGenerator Class API

The StepGenerator manages execution state snapshots for visualization.

#### Class Definition
```typescript
class StepGenerator {
    private steps: StepState[] = []
    
    addStep(step: StepState): void
    getSteps(): StepState[]
    getStepCount(): number
    getLastStep(): StepState | undefined
    clear(): void
}
```

**Methods:**
- `addStep()` - Adds a new step with auto-incremented step number
- `getSteps()` - Returns all captured steps
- `getStepCount()` - Returns total number of steps
- `getLastStep()` - Returns the most recent step
- `clear()` - Resets the step collection

**Section sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

### Step State Types

The engine defines comprehensive types for execution state management:

#### Core Types
```typescript
interface CallFrame {
    id: string
    functionName: string
    args: unknown[]
    returnValue?: unknown
    contextId: string
    isAsync: boolean
    isSuspended: boolean
}

interface ExecutionContext {
    id: string
    type: 'global' | 'function' | 'block'
    name: string
    parentId: string | null
    variables: Map<string, VariableInfo>
}

interface VariableInfo {
    name: string
    value: unknown
    kind: 'var' | 'let' | 'const' | 'param'
    initialized: boolean
}
```

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L3-L28)

#### Async Operation Types
```typescript
interface WebAPIOperation {
    id: string
    type: 'setTimeout' | 'setInterval' | 'fetch' | 'promise'
    label: string
    delay: number
    elapsed: number
    callback: string
    startStep: number
}

interface Task {
    id: string
    source: string
    label: string
    callback: string
}

interface Microtask {
    id: string
    promiseId?: string
    type: 'then' | 'catch' | 'finally' | 'await'
    label: string
    callback: string
}
```

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L30-L56)

#### Step State and Utilities
```typescript
interface StepState {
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

type EventLoopPhase = 
    | 'idle'
    | 'executing'
    | 'checkingMicrotasks'
    | 'runningMicrotask'
    | 'checkingTasks'
    | 'runningTask'
    | 'checkingWebAPIs'

function createId(): string
function serializeValue(value: unknown): string
```

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L58-L175)

## Dependency Analysis

```mermaid
graph TB
subgraph "Parser Dependencies"
AcornParser[AcornParser.ts]
Acorn[Acorn Library]
end
subgraph "Interpreter Dependencies"
Interpreter[Interpreter.ts]
StepGenerator[StepGenerator.ts]
Types[types.ts]
AcornParser[AcornParser.ts]
end
subgraph "Stepper Dependencies"
StepGenerator[StepGenerator.ts]
Types[types.ts]
end
AcornParser --> Interpreter
StepGenerator --> Interpreter
Types --> Interpreter
Types --> StepGenerator
Interpreter -.-> Acorn
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L2)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L13)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L1)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L2)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L13)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L1)

## Performance Considerations

### Execution Limits
The interpreter implements several safeguards to prevent infinite loops and excessive memory usage:

- **Step Limit**: Maximum 10,000 execution steps before termination
- **Loop Iteration Limits**: Maximum 1,000 iterations per loop construct
- **Event Loop Iterations**: Maximum 100 iterations of the event loop

### Memory Management
- Execution contexts are cloned for each step to maintain immutable snapshots
- Variable maps are deep-cloned to prevent cross-step contamination
- Promise tracking uses efficient Map structures for O(1) lookups

### Parsing Performance
- Acorn parsing is optimized for modern JavaScript syntax
- Location tracking enables precise error reporting
- Try-parse variant prevents exceptions for error handling scenarios

## Troubleshooting Guide

### Common Issues and Solutions

#### Syntax Errors
**Problem**: `Error: Syntax Error: ...`
**Cause**: Invalid JavaScript syntax in source code
**Solution**: Use `tryParse()` instead of `parseCode()` for graceful error handling

#### Execution Limits Exceeded
**Problem**: `Error: Execution limit exceeded (possible infinite loop)`
**Cause**: Code contains infinite loops or excessive recursion
**Solution**: Review loop conditions and recursion depth

#### Variable Assignment Errors
**Problem**: `Error: Assignment to constant variable: ...`
**Cause**: Attempting to reassign a `const` variable
**Solution**: Change `const` to `let` or remove assignment

#### Promise Resolution Issues
**Problem**: Promise callbacks not executing
**Cause**: Missing event loop processing or incorrect promise state
**Solution**: Ensure `processEventLoop()` is called and promises are properly resolved

### Debugging Tips

1. **Enable Step Logging**: Use the returned `StepState[]` array for detailed execution traces
2. **Monitor Call Stack**: Inspect `callStack` property for function call history
3. **Track Variables**: Monitor `executionContexts` for variable state changes
4. **Debug Async Operations**: Check `webAPIs`, `taskQueue`, and `microtaskQueue` for async behavior

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L250-L251)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L418)

## Conclusion

The JavaScript execution engine provides a comprehensive foundation for educational visualization tools. Its modular architecture separates parsing, execution, and visualization concerns while maintaining detailed execution state for learning purposes.

Key strengths include:
- **Complete Language Support**: ES2022 syntax with modern features
- **Robust Error Handling**: Comprehensive error detection and reporting
- **Visualization-Friendly Design**: Immutable step snapshots with detailed state
- **Extensible Architecture**: Clean separation of concerns enables easy customization

The engine is particularly valuable for educational applications where understanding JavaScript execution flow is crucial. Its design allows developers to create interactive visualizations that help learners grasp complex concepts like closures, async/await, and the event loop.

For custom integration, the dual API design (parseCode vs tryParse) accommodates both strict error handling and graceful fallback scenarios, making it suitable for various use cases from simple code execution to sophisticated educational platforms.