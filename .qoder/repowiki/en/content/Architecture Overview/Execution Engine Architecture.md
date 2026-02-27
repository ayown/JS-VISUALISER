# Execution Engine Architecture

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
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
This document describes the three-tier execution engine architecture that powers the JavaScript visualizer. The engine consists of:
- Parser tier: JavaScript code parsing and AST generation
- Interpreter tier: AST evaluation, variable scoping, execution context management, and event loop simulation
- Stepper tier: step sequence generation and immutable execution snapshots
- Visualizer integration: React components that render execution state in real-time

The system supports synchronous and asynchronous JavaScript semantics, including function calls, variable scoping, promises, and the browser event loop with microtasks and macrotasks.

## Project Structure
The execution engine resides under src/engine with three primary subsystems:
- parser: Acorn-based JavaScript parsing
- interpreter: AST evaluator and runtime state manager
- stepper: step sequencing and state capture

The visualizer components live under src/components/visualizer and consume state from the central Zustand store.

```mermaid
graph TB
subgraph "Parser Tier"
AP["AcornParser.ts"]
end
subgraph "Interpreter Tier"
INT["Interpreter.ts"]
EVAL["Evaluator Functions<br/>AST handlers"]
end
subgraph "Stepper Tier"
SG["StepGenerator.ts"]
TYPES["types.ts"]
end
subgraph "Store"
STORE["visualizerStore.ts"]
end
subgraph "Visualizer UI"
LAYOUT["VisualizerLayout.tsx"]
CS["CallStack.tsx"]
EC["ExecutionContext.tsx"]
EL["EventLoop.tsx"]
WA["WebAPIs.tsx"]
TQ["TaskQueue.tsx"]
MQ["MicrotaskQueue.tsx"]
end
AP --> INT
INT --> SG
SG --> TYPES
STORE --> INT
STORE --> SG
STORE --> TYPES
STORE --> LAYOUT
LAYOUT --> CS
LAYOUT --> EC
LAYOUT --> EL
LAYOUT --> WA
LAYOUT --> TQ
LAYOUT --> MQ
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Core Components
- AcornParser: Parses JavaScript code into an Acorn AST with location tracking and robust error handling.
- Interpreter: Drives execution by walking the AST, maintaining call stacks and execution contexts, evaluating expressions, handling control flow, and simulating the event loop.
- StepGenerator: Produces immutable step snapshots capturing the entire runtime state at each execution point.
- Types: Defines the execution model, queues, call frames, contexts, and serialization helpers.

Key runtime constructs:
- Call frames represent function invocations with arguments, return values, and context binding.
- Execution contexts model lexical scopes (global, function, block) with variable maps.
- Web API operations simulate browser APIs (timers, fetch) and their lifecycle.
- Task and microtask queues model the event loop’s macrotask and microtask phases.
- Promise tracking maintains state transitions and callback registration.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L3-L175)

## Architecture Overview
The engine follows a layered design:
- Parser produces a structured AST with metadata for accurate line tracking.
- Interpreter evaluates statements and expressions, updating runtime state and emitting steps.
- StepGenerator captures immutable snapshots of the runtime state.
- Store orchestrates parsing, execution, and step navigation.
- Visualizer components subscribe to the store and render the current step.

```mermaid
sequenceDiagram
participant UI as "Editor UI"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Engine as "Interpreter.ts"
participant Steps as "StepGenerator.ts"
UI->>Store : "runCode()"
Store->>Parser : "parseCode(code)"
Parser-->>Store : "AST"
Store->>Engine : "new Interpreter(AST, code)"
Engine->>Steps : "recordStep(initial)"
loop AST traversal
Engine->>Engine : "evaluateNode(statement/expression)"
Engine->>Steps : "recordStep(snapshot)"
end
Engine->>Engine : "processEventLoop()"
Engine->>Steps : "recordStep(final)"
Steps-->>Store : "getSteps()"
Store-->>UI : "steps, currentStep"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L17)

## Detailed Component Analysis

### Interpreter.ts: Core JavaScript Execution Engine
Responsibilities:
- AST traversal and evaluation via dedicated handlers for statements and expressions.
- Variable scoping and context management with support for global, function, and block scopes.
- Function call handling with parameter binding, call frame creation, and return value propagation.
- Control flow constructs: if/else, while, for loops with iteration limits to prevent infinite loops.
- Expression evaluation: literals, identifiers, binary/logical/unary operations, assignments, updates, member/array/object expressions, arrow/function expressions, new expressions, template literals, await.
- Built-in function handling: console methods, setTimeout/setInterval, Promise static methods, array methods, and Promise constructor.
- Event loop simulation: microtasks, tasks, and Web API timers with phase transitions.

Execution flow control:
- recordStep captures immutable snapshots with call stack, contexts, queues, and console output.
- MAX_STEPS and per-loop iteration caps protect against infinite execution.
- processEventLoop coordinates microtask execution, timer completion, task dispatch, and phase transitions.

Error handling:
- Throws on step limits and excessive loop iterations.
- Catches and rethrows syntax errors from the parser with descriptive messages.
- Handles built-in lookups and throws on invalid assignments to const.

Extensibility:
- New statement types can be added by extending evaluateNode and adding a handler.
- New expression types can be supported by extending evaluateExpression.
- Additional built-in functions and APIs can be integrated by expanding handler methods.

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
-recordStep(desc, line) void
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
+parentId string?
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
Interpreter --> StepGenerator : "records steps"
Interpreter --> ExecutionContext : "manages"
Interpreter --> CallFrame : "creates"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [types.ts](file://src/engine/stepper/types.ts#L3-L90)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L3-L175)

### AcornParser.ts: JavaScript Parsing and AST Generation
Capabilities:
- Parses JavaScript with modern ECMAScript features enabled.
- Configures location tracking and range information for precise line mapping.
- Provides two modes:
  - parseCode: throws on syntax errors
  - tryParse: returns union type with either AST or error message

Integration:
- Called by the store to produce an AST before interpreter execution.
- Ensures early failure on invalid syntax with clear error messages.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L74-L80)

### StepGenerator.ts: Factory Pattern for Execution Snapshots
Responsibilities:
- Maintains a sequence of immutable StepState snapshots.
- Assigns monotonically increasing step numbers.
- Provides accessors for retrieving steps, counts, and last step.

Usage:
- Interpreter invokes recordStep to emit a snapshot after each significant operation.
- Store retrieves the complete step sequence for UI navigation.

**Section sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

### Stepper Types Definition System
Defines the execution model:
- CallFrame: function invocation metadata.
- ExecutionContext: scope with variable map and parent linkage.
- VariableInfo: typed variable storage with initialization state.
- WebAPIOperation: timer and fetch operations with progress tracking.
- Task and Microtask: queue entries for event loop phases.
- EventLoopPhase: enumerated phases for visualization.
- StepState: complete snapshot at each step.
- Utilities: ID generation, value serialization, context cloning.

Extensibility:
- New queue item types can be added by extending Task/Microtask interfaces.
- New step types can be introduced via StepType union.

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L3-L175)

### Visualizer Integration: Rendering Execution State
Store orchestration:
- Parses code, creates interpreter, executes, and exposes steps and current step.
- Manages auto-play speed and console output synchronization.

UI components:
- VisualizerLayout composes panels for call stack, execution contexts, event loop, Web APIs, task queue, and microtask queue.
- CallStack renders the active call chain with args and return values.
- ExecutionContext displays variables across active and parent scopes with kind indicators.
- EventLoop shows the current event loop phase with animated visualization.
- WebAPIs lists pending timers with progress bars.
- TaskQueue and MicrotaskQueue render queue contents with priority cues.

```mermaid
graph LR
STORE["visualizerStore.ts"] --> |provides| LAYOUT["VisualizerLayout.tsx"]
LAYOUT --> CS["CallStack.tsx"]
LAYOUT --> EC["ExecutionContext.tsx"]
LAYOUT --> EL["EventLoop.tsx"]
LAYOUT --> WA["WebAPIs.tsx"]
LAYOUT --> TQ["TaskQueue.tsx"]
LAYOUT --> MQ["MicrotaskQueue.tsx"]
STORE --> |subscribes| CS
STORE --> |subscribes| EC
STORE --> |subscribes| EL
STORE --> |subscribes| WA
STORE --> |subscribes| TQ
STORE --> |subscribes| MQ
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)

## Dependency Analysis
High-level dependencies:
- Parser depends on Acorn and exports parseCode/tryParse.
- Interpreter depends on StepGenerator and steppper types, and uses Acorn Node types.
- Store depends on Parser and Interpreter to produce steps.
- Visualizer components depend on the store selectors and steppper types for rendering.

```mermaid
graph TD
ACORN["AcornParser.ts"] --> INT["Interpreter.ts"]
INT --> SG["StepGenerator.ts"]
SG --> TYPES["types.ts"]
STORE["visualizerStore.ts"] --> INT
STORE --> SG
STORE --> TYPES
LAYOUT["VisualizerLayout.tsx"] --> STORE
CS["CallStack.tsx"] --> STORE
EC["ExecutionContext.tsx"] --> STORE
EL["EventLoop.tsx"] --> STORE
WA["WebAPIs.tsx"] --> STORE
TQ["TaskQueue.tsx"] --> STORE
MQ["MicrotaskQueue.tsx"] --> STORE
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L2)
- [types.ts](file://src/engine/stepper/types.ts#L1-L1)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L3-L4)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L9)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L2)
- [types.ts](file://src/engine/stepper/types.ts#L1-L1)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L3-L4)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L9)

## Performance Considerations
- Step limits: The interpreter enforces a maximum step count and per-loop iteration caps to avoid infinite loops and long-running executions.
- Immutable snapshots: Each step duplicates call stack and context maps; consider lazy cloning or structural sharing for very large programs.
- Event loop simulation: The loop runs a bounded number of iterations; consider configurable limits for heavy async workloads.
- Value serialization: Large object serialization truncates output; this reduces rendering overhead but may hide details.
- Rendering: Framer Motion animations are applied per item; for very large queues, consider virtualization or throttling.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Syntax errors during parsing: The parser throws descriptive errors; fix syntax before execution.
- Infinite loops or excessive steps: The interpreter stops after step limits; refactor loops with proper termination conditions.
- Assignment to const: Interpreter throws on attempts to modify constants; adjust variable declarations.
- Missing callbacks in queues: Ensure Promise callbacks and timers are registered; verify event loop phases are progressing.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L25-L30)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L249-L252)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L418)

## Conclusion
The execution engine provides a modular, extensible foundation for visualizing JavaScript execution. The three-tier architecture cleanly separates parsing, interpretation, and stepping, enabling precise control over execution snapshots and seamless integration with the visualizer UI. The design accommodates both synchronous and asynchronous semantics, with clear extension points for future JavaScript features and richer runtime modeling.