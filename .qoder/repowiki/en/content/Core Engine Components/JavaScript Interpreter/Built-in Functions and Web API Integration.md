# Built-in Functions and Web API Integration

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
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
This document explains how the interpreter handles built-in JavaScript functions and integrates with Web APIs. It covers:
- Built-in function handling for console methods, mathematical operators, and type conversion
- Method call delegation for built-in objects (arrays, promises)
- Web API operation tracking for setTimeout and setInterval
- Promise static and instance method handling
- The event loop integration for asynchronous operations
- Visualization of console output, Web API operations, and execution steps

## Project Structure
The interpreter and visualization pipeline are organized around a core interpreter that evaluates AST nodes, records execution steps, and manages asynchronous operations. Visualization components render the interpreter’s state.

```mermaid
graph TB
subgraph "Engine"
A["Interpreter.ts"]
B["types.ts"]
C["StepGenerator.ts"]
end
subgraph "Visualization"
D["ConsoleOutput.tsx"]
E["WebAPIs.tsx"]
F["visualizerStore.ts"]
end
A --> B
A --> C
F --> A
F --> D
F --> E
D --> F
E --> F
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L56)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Core Components
- Interpreter: Evaluates AST nodes, manages execution context and call stack, handles built-in functions, and orchestrates asynchronous operations.
- StepGenerator: Produces immutable snapshots of execution state at each step.
- Types: Defines runtime types for execution frames, Web API operations, queues, and console output.
- Visualization components: Render console output and Web API operations based on the store’s current step state.

Key responsibilities:
- Built-in function detection and delegation
- Method call resolution for console, arrays, and promises
- Web API operation lifecycle (tracking, scheduling, completion)
- Promise lifecycle (creation, resolution, rejection, chaining)
- Event loop integration for microtasks and tasks

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L131)
- [types.ts](file://src/engine/stepper/types.ts#L30-L90)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

## Architecture Overview
The interpreter evaluates code synchronously while modeling asynchronous behavior through explicit queues and operation tracking. The visualization reads the recorded steps to present the evolving state.

```mermaid
sequenceDiagram
participant Parser as "AST Parser"
participant Interp as "Interpreter"
participant StepGen as "StepGenerator"
participant Store as "visualizerStore"
participant View as "ConsoleOutput/WebAPIs"
Parser->>Interp : "AST(Program)"
Interp->>StepGen : "recordStep(initial)"
loop "Statements"
Interp->>Interp : "evaluateNode()"
alt "Built-in call"
Interp->>Interp : "evalCallExpression()/evalMethodCall()"
Interp->>Interp : "handleConsoleMethod()/handleSetTimeout()"
Interp->>StepGen : "recordStep(updated state)"
end
end
Interp->>Interp : "processEventLoop()"
Interp->>StepGen : "recordStep(final)"
Store->>View : "Subscribe to current step"
View-->>Store : "Render console/webapis"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L582-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L56)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L65)

## Detailed Component Analysis

### Built-in Function Handling
The interpreter recognizes built-in identifiers and delegates to native functions or internal handlers:
- console: Provides log, error, warn, and info methods; outputs are recorded and rendered.
- Promise: Native Promise constructor and static methods (resolve, reject).
- setTimeout/setInterval: Schedules Web API operations and tasks.
- Primitive globals: undefined, null, true, false.

Delegation mechanisms:
- Identifier lookup resolves built-ins and returns either a native function or a custom wrapper for visualization.
- Call expressions on MemberExpression delegate to evalMethodCall, which dispatches to specialized handlers.

Examples of handled operations:
- console.log("message") → records output and step
- Promise.resolve(value) → creates tracked promise and returns a wrapper
- setTimeout(callback, delay) → schedules a Web API operation and a task

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L394-L404)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L582-L595)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)

### Method Call Resolution and Delegation
When evaluating MemberExpression calls, the interpreter:
- Resolves the object and method name
- Routes to:
  - Console handler for console.log/error/warn/info
  - Promise static handler for Promise.resolve/reject
  - Promise instance handler for then/catch/finally
  - Array handler for array methods (push, pop, slice, map, filter, forEach, reduce, join, includes, indexOf, length)
- Records steps for each invocation

```mermaid
flowchart TD
Start(["MemberExpression"]) --> Obj["Resolve object"]
Obj --> IsConsole{"Is console?"}
IsConsole --> |Yes| Console["handleConsoleMethod()"]
IsConsole --> |No| IsPromise{"Is Promise?"}
IsPromise --> |Yes| PromiseStatic["handlePromiseStaticMethod()"]
IsPromise --> |No| IsInstance{"Has __promiseId?"}
IsInstance --> |Yes| PromiseInst["handlePromiseInstanceMethod()"]
IsInstance --> |No| IsArray{"Is Array?"}
IsArray --> |Yes| ArrayMethods["handleArrayMethod()"]
IsArray --> |No| Unknown["Record generic call"]
Console --> End(["Return"])
PromiseStatic --> End
PromiseInst --> End
ArrayMethods --> End
Unknown --> End
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L553-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L582-L595)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L767-L819)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L553-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L767-L819)

### Console Output Recording and Rendering
- The interpreter captures console outputs with type, arguments, and timestamp.
- Outputs are appended to the consoleOutput array and included in each step snapshot.
- The ConsoleOutput component renders the latest consoleOutput from the current step.

Example flow:
- console.log("Hello") → append to consoleOutput → record step → render via ConsoleOutput.tsx

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L582-L595)
- [types.ts](file://src/engine/stepper/types.ts#L68-L73)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L32-L53)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L87-L93)

### Web API Operation Tracking and Timer Scheduling
- setTimeout:
  - Creates a WebAPIOperation with id, type, label, delay, elapsed, callback, and startStep.
  - Stores a Task in scheduledTimers for later movement to taskQueue.
  - Records step indicating timer scheduling.
- setInterval:
  - Currently returns an id and logs the call; the implementation does not schedule repeated tasks in this codebase.

```mermaid
sequenceDiagram
participant Eval as "evalCallExpression()"
participant Int as "Interpreter"
participant WAPI as "WebAPIOperation"
participant ST as "scheduledTimers"
participant TQ as "taskQueue"
participant EL as "processEventLoop()"
Eval->>Int : "handleSetTimeout(args)"
Int->>WAPI : "create WebAPIOperation"
Int->>ST : "store {callback, delay, task}"
Int->>Int : "recordStep()"
EL->>EL : "advance timers"
EL->>TQ : "move task to queue"
EL->>Int : "recordStep(task executed)"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L630)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [types.ts](file://src/engine/stepper/types.ts#L30-L47)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [types.ts](file://src/engine/stepper/types.ts#L30-L47)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L25-L57)

### Promise Integration
- Promise static methods:
  - Promise.resolve(value): creates a fulfilled tracked promise and returns a wrapper with __promiseId.
  - Promise.reject(reason): creates a rejected tracked promise and returns a wrapper.
- Promise constructor:
  - Creates a pending tracked promise.
  - Exposes resolve/reject functions to the executor.
  - On resolve/reject, enqueues then/catch callbacks as microtasks.
- Promise instance methods:
  - then: registers callbacks; if promise is already fulfilled, queues a microtask.
  - catch: registers callbacks; if promise is already rejected, queues a microtask.
  - finally: registers callbacks; if promise is settled, queues a microtask.
- await:
  - If the operand is a tracked promise that is fulfilled, returns the resolved value; otherwise, records awaiting behavior.

```mermaid
flowchart TD
PStart(["new Promise(executor)"]) --> Track["Create tracked promise (pending)"]
Track --> Exec["Execute executor(resolve, reject)"]
Exec --> Resolved{"resolve(value)?"}
Resolved --> |Yes| Fulfill["state=fulfilled, value=value"]
Fulfill --> EnqueueThen["Enqueue then callbacks as microtasks"]
Resolved --> |No| Rejected{"reject(reason)?"}
Rejected --> |Yes| Reject["state=rejected, value=reason"]
Reject --> EnqueueCatch["Enqueue catch callbacks as microtasks"]
Rejected --> |No| Pending["Remain pending"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1068-L1082)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1068-L1082)

### Property Access Resolution
MemberExpression evaluation supports:
- Computed property access (obj[prop])
- Static property access (obj.prop)

It resolves object values and returns the property or undefined.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L886-L895)

### Mathematical Operators and Type Conversion
The interpreter evaluates binary, logical, unary, assignment, update, conditional, and template literal expressions. Built-in operators include arithmetic, comparison, bitwise, logical, and string/template operations.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L435-L462)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L464-L473)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L475-L487)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1055-L1066)

## Dependency Analysis
The interpreter depends on typed execution structures and a step generator to produce immutable snapshots. Visualization components depend on the store to subscribe to the current step and render state.

```mermaid
graph LR
Interp["Interpreter.ts"] --> Types["types.ts"]
Interp --> StepGen["StepGenerator.ts"]
Store["visualizerStore.ts"] --> Interp
Store --> Console["ConsoleOutput.tsx"]
Store --> WebAPI["WebAPIs.tsx"]
Console --> Store
WebAPI --> Store
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L56)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Performance Considerations
- Step limits: The interpreter enforces a maximum step count to prevent infinite loops.
- Event loop iteration cap: The event loop processes a bounded number of ticks to avoid starvation.
- Array method handling: Some methods delegate to native implementations; others simulate execution with function callbacks.

Recommendations:
- Keep console output concise to minimize serialization overhead.
- Prefer native array methods for large datasets to leverage optimized implementations.
- Monitor scheduledTimers size to avoid unbounded growth.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1093)

## Troubleshooting Guide
Common issues and diagnostics:
- Execution limit exceeded: Indicates potential infinite loops or deep recursion; review control flow and step counts.
- Unhandled built-in: If a built-in is not recognized, lookup returns undefined; verify identifier spelling and supported built-ins.
- Promise chaining: Ensure resolve/reject are invoked; otherwise, promises remain pending and microtasks are not enqueued.
- Timer scheduling: setTimeout stores tasks in scheduledTimers; confirm delays and completion transitions to taskQueue.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L394-L404)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L951-L990)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1114-L1126)

## Conclusion
The interpreter provides a comprehensive model for built-in function handling and Web API integration. It captures synchronous execution while simulating asynchronous behavior through explicit queues and operation tracking. Visualization components render console output and Web API states, enabling learners to observe the JavaScript event loop and promise lifecycle in action.