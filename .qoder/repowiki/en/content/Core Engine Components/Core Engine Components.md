# Core Engine Components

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
This document explains the core execution engine that powers the JavaScript visualizer. It covers the three main layers:
- JavaScript Interpreter: Evaluates AST nodes and manages execution state
- Parser: Transforms source code into an Abstract Syntax Tree (AST)
- Step Generator: Produces execution snapshots (steps) for visualization

The interpreter handles JavaScript constructs, manages execution contexts and scoping, tracks closures, and simulates asynchronous operations via the event loop. The step generator captures immutable snapshots of the runtime state at each step, enabling rich visualizations.

## Project Structure
The engine resides under src/engine with three primary modules:
- interpreter: Contains the Interpreter class and AST evaluation logic
- parser: Provides parsing using Acorn
- stepper: Defines types and the StepGenerator for snapshots

```mermaid
graph TB
subgraph "Engine"
P["Parser<br/>AcornParser.ts"]
I["Interpreter<br/>Interpreter.ts"]
S["StepGenerator<br/>StepGenerator.ts"]
T["Types<br/>types.ts"]
end
subgraph "Visualizer UI"
V1["CallStack.tsx"]
V2["ExecutionContext.tsx"]
V3["EventLoop.tsx"]
V4["MicrotaskQueue.tsx"]
V5["TaskQueue.tsx"]
V6["WebAPIs.tsx"]
V7["ConsoleOutput.tsx"]
end
P --> I
I --> S
S --> T
S --> V1
S --> V2
S --> V3
S --> V4
S --> V5
S --> V6
S --> V7
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Core Components
- Parser (AcornParser.ts): Parses JavaScript code into an AST with location metadata and support for modern ECMAScript features.
- Interpreter (Interpreter.ts): Walks the AST, evaluates expressions/statements, manages execution contexts and call frames, and simulates asynchronous operations.
- Step Generator (StepGenerator.ts) + Types (types.ts): Produces immutable StepState snapshots capturing the entire runtime state at each step.

Key runtime structures:
- CallFrame: Tracks function invocations and their context
- ExecutionContext: Manages variable bindings per scope (global, function, block)
- WebAPIOperation, Task, Microtask: Represent asynchronous operations and queues
- StepState: Complete snapshot of the engine state for visualization

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [types.ts](file://src/engine/stepper/types.ts#L4-L175)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

## Architecture Overview
The engine follows a layered design:
- Parser produces an AST from source code
- Interpreter traverses the AST, evaluating nodes and mutating state
- StepGenerator records snapshots after significant events
- Visualizer components consume StepState to render runtime behavior

```mermaid
sequenceDiagram
participant Src as "Source Code"
participant Parser as "AcornParser"
participant Interp as "Interpreter"
participant Steps as "StepGenerator"
participant UI as "Visualizer"
Src->>Parser : "parseCode()"
Parser-->>Interp : "AST(Program)"
Interp->>Interp : "evaluate AST"
Interp->>Steps : "recordStep()"
Steps-->>UI : "StepState[]"
Interp->>Interp : "processEventLoop()"
Interp->>Steps : "recordStep()"
Steps-->>UI : "StepState[]"
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

## Detailed Component Analysis

### Parser: Acorn-based Code Transformation
Responsibilities:
- Parse JavaScript code into an AST with precise location information
- Support modern ECMAScript features and allow specific language constructs outside strict contexts
- Provide robust error reporting for syntax errors

Key behaviors:
- Uses Acorn with options enabling ECMAScript 2022, script source type, and location/range tracking
- Wraps exceptions into user-friendly syntax error messages
- Offers both throwing and safe parsing modes

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)

### Interpreter: AST Evaluation and Execution State
Responsibilities:
- Traverse and evaluate AST nodes
- Manage execution contexts and variable scoping
- Track call frames and closures
- Handle synchronous and asynchronous constructs
- Generate step snapshots at meaningful moments

Core mechanisms:
- Execution state: callStack, contexts, activeContextId, globalContextId
- Asynchronous state: webAPIs, taskQueue, microtaskQueue, eventLoopPhase, scheduledTimers
- Promise tracking: tracked promises with then/catch/finally callbacks
- Safety limits: step count and loop iteration caps

Evaluation pipeline:
- Program traversal: iterate statements in program body
- Statement evaluation: dispatch to specialized handlers for declarations, control flow, blocks
- Expression evaluation: dispatch to handlers for literals, identifiers, operators, calls, members, objects, arrays, templates, await, etc.
- Function invocation: create function context, bind parameters, execute body, manage return values
- Built-ins and APIs: handle console methods, setTimeout/setInterval, Promise static and instance methods, Array methods

Scoping and closures:
- Variable lookup walks up the context chain
- Block statements create child contexts with parent references
- Function values capture closureContextId for lexical scoping simulation

Asynchronous handling:
- setTimeout scheduling registers WebAPIOperation and a pending Task
- Event loop processes microtasks first, then tasks, then moves completed timers to the task queue
- Promise resolution/rejection enqueues microtasks for then/catch/finally callbacks

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L433)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

#### Class Model: Interpreter and Related Types
```mermaid
classDiagram
class Interpreter {
-ast Program
-stepGenerator StepGenerator
-lines string[]
-callStack CallFrame[]
-contexts ExecutionContext[]
-activeContextId string
-globalContextId string
-webAPIs WebAPIOperation[]
-taskQueue Task[]
-microtaskQueue Microtask[]
-eventLoopPhase EventLoopPhase
-promises Map~string, TrackedPromise~
-consoleOutput ConsoleOutput[]
-stepCount number
-MAX_STEPS number
+execute() StepState[]
-evaluateNode(node) unknown
-evaluateExpression(node) unknown
-callFunction(func, args, name, line) unknown
-processEventLoop() void
}
class StepGenerator {
-steps StepState[]
+addStep(step) void
+getSteps() StepState[]
+getStepCount() number
+getLastStep() StepState
+clear() void
}
class ExecutionContext {
+id string
+type "global"|"function"|"block"
+name string
+parentId string
+variables Map~string, VariableInfo~
}
class CallFrame {
+id string
+functionName string
+args unknown[]
+returnValue unknown
+contextId string
+isAsync boolean
+isSuspended boolean
}
class WebAPIOperation {
+id string
+type "setTimeout"|"setInterval"|"fetch"|"promise"
+label string
+delay number
+elapsed number
+callback string
+startStep number
}
class Task {
+id string
+source string
+label string
+callback string
}
class Microtask {
+id string
+promiseId string
+type "then"|"catch"|"finally"|"await"
+label string
+callback string
}
class ConsoleOutput {
+type "log"|"error"|"warn"|"info"
+args unknown[]
+timestamp number
}
class StepState {
+stepNumber number
+description string
+callStack CallFrame[]
+executionContexts ExecutionContext[]
+activeContextId string
+webAPIs WebAPIOperation[]
+taskQueue Task[]
+microtaskQueue Microtask[]
+currentLine number
+currentNode Node
+eventLoopPhase EventLoopPhase
+consoleOutput ConsoleOutput[]
+highlightedElements HighlightedElement[]
}
Interpreter --> StepGenerator : "records steps"
StepGenerator --> StepState : "produces"
StepState --> CallFrame : "contains"
StepState --> ExecutionContext : "contains"
StepState --> WebAPIOperation : "contains"
StepState --> Task : "contains"
StepState --> Microtask : "contains"
StepState --> ConsoleOutput : "contains"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [types.ts](file://src/engine/stepper/types.ts#L4-L175)

### Step Generator: Execution Snapshots
Responsibilities:
- Maintain a sequence of StepState snapshots
- Assign monotonically increasing step numbers
- Provide accessors for current step count and last step

Snapshot contents:
- Structural state: callStack, executionContexts, activeContextId
- Queues: webAPIs, taskQueue, microtaskQueue
- Runtime: eventLoopPhase, consoleOutput, current position (line/node)
- Visualization aids: highlightedElements

**Section sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

## Architecture Overview
The engine integrates parsing, interpretation, and step recording into a cohesive pipeline. The visualizer consumes StepState to render runtime dynamics.

```mermaid
graph TB
A["AcornParser.parseCode"] --> B["Interpreter.execute"]
B --> C["StepGenerator.addStep"]
C --> D["StepState[]"]
D --> E["Visualizer Components"]
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

## Detailed Component Analysis

### AST Evaluation Process
The interpreter evaluates statements and expressions by type:
- Statements: variable declarations, function declarations, expression statements, return statements, if/else, while, for, block statements
- Expressions: literals, identifiers, binary/logical/unary, assignments, updates, calls, members, arrays, objects, arrow/function expressions, new, conditional, template literals, await

Control flow and loops:
- IfStatement checks conditions and evaluates branches accordingly
- While/For loops execute bodies and honor early returns
- BlockStatement creates scoped contexts and restores parent context after execution

Expressions:
- Binary/Logical/Unary operators perform arithmetic, comparisons, logical short-circuiting, and type coercion
- MemberExpression supports computed and static property access
- ObjectExpression and ArrayExpression construct objects and arrays from evaluated properties/elements
- TemplateLiteral concatenates quasis and evaluated expressions
- AwaitExpression inspects promise state and either resumes or yields

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L233-L291)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L435-L522)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L886-L931)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1055-L1066)

### Execution Context Management and Scoping
Mechanisms:
- Global context initialization with built-ins (console, undefined)
- Function context creation with parameter binding and closure capture
- Block context creation with parent linkage
- Variable lookup walks the context chain; assignment respects const immutability
- Active context switching during function calls and block execution

Closures:
- Function values carry closureContextId to preserve lexical scope
- Lookup resolves identifiers across nested scopes

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L96)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L433)

### Closure Handling
- FunctionDeclaration and FunctionExpression capture the current activeContextId as closureContextId
- During evaluation, function values include name, params, body, and closureContextId
- Call sites create function contexts linked to the captured closure

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L200-L221)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L909-L918)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L852)

### Asynchronous Operations and Event Loop
Supported constructs:
- setTimeout: schedules a WebAPIOperation and a Task; completed timers move to taskQueue
- Promise static methods: Promise.resolve/reject create tracked promises
- Promise instance methods: then/catch/finally register callbacks; fulfill/reject enqueue microtasks
- await: inspects promise state and resumes when fulfilled

Event loop phases:
- idle, executing, checkingMicrotasks, runningMicrotask, checkingTasks, runningTask, checkingWebAPIs

Processing:
- Microtasks are processed to completion before tasks
- Completed timers are moved from scheduledTimers to taskQueue
- Tasks are dequeued and executed (visualization placeholder)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

### Step Generation Mechanism
Recording points:
- Program start and completion
- Variable declarations and assignments
- Function calls and returns
- Control flow decisions and loop iterations
- Conditional checks and expression evaluations
- Web API scheduling and completion
- Task and microtask additions and executions
- Promise creation, resolution, rejection
- Event loop ticks

Snapshot structure:
- Immutable copy of callStack and contexts
- Current line and node for positioning
- Event loop phase and console output
- Highlighted elements for UI focus

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

## Dependency Analysis
The engine exhibits clean separation of concerns:
- Parser depends on Acorn for AST construction
- Interpreter depends on StepGenerator for snapshots and on types for runtime structures
- StepGenerator depends on types for StepState shape
- Visualizer components depend on StepState for rendering

```mermaid
graph LR
Acorn["AcornParser.ts"] --> AST["AST(Program)"]
AST --> Interp["Interpreter.ts"]
Interp --> SG["StepGenerator.ts"]
SG --> ST["types.ts (StepState)"]
Interp --> Types["types.ts (CallFrame, ExecutionContext, etc.)"]
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Performance Considerations
- Safety limits: step count cap prevents infinite loops; loop iteration caps protect against tight cycles
- Snapshot cloning: contexts are cloned for immutable snapshots; avoid excessive deep cloning by limiting step frequency
- Event loop bounds: maximum iterations prevent runaway event loop processing
- Value serialization: custom serializer avoids heavy object stringification; consider lazy formatting in UI for large structures

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- Execution limit exceeded: indicates potential infinite loop or recursion; review control flow and termination conditions
- Loop iteration limit exceeded: suggests unbounded loops; verify loop conditions and increment/update logic
- Assignment to constant: const reassignment throws; ensure proper variable kind usage
- Unhandled constructs: unsupported AST node types return undefined; extend evaluators as needed
- Promise callback resolution: ensure promise state transitions and microtask queue entries are consistent

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L250-L251)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L418)

## Conclusion
The core engine composes a robust interpreter, a precise parser, and a comprehensive step generator to visualize JavaScript execution. It accurately models scoping, closures, and asynchronous behavior, producing detailed snapshots suitable for educational visualization. Extending evaluators and refining the event loop will further enhance fidelity and coverage of modern JavaScript features.