# Store API

<cite>
**Referenced Files in This Document**
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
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
This document provides comprehensive API documentation for the Zustand store interface used by the JavaScript Visualizer application. It covers all state properties and action methods, along with selector hooks designed for efficient component rendering. The store orchestrates the execution of JavaScript code, manages step-by-step visualization, and exposes granular selectors for each aspect of the runtime model (call stack, execution contexts, Web APIs, queues, and more).

## Project Structure
The store is implemented as a single Zustand store module that integrates with the interpreter and stepper systems. It exposes:
- A primary store hook for state and actions
- Optimized selector hooks for individual runtime aspects

```mermaid
graph TB
VS["visualizerStore.ts<br/>Primary store and actions"]
TS["types.ts<br/>StepState and runtime types"]
INT["Interpreter.ts<br/>Execution engine"]
UI["Components<br/>UI panels using selectors"]
VS --> TS
VS --> INT
UI --> VS
UI --> TS
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L98-L139)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Core Components
This section documents the store’s state properties and action methods, plus the selector hooks that provide fine-grained access to runtime data.

### State Properties
- code: string
  - Current JavaScript code under visualization.
- isRunning: boolean
  - Indicates whether the interpreter is currently stepping through code.
- steps: StepState[]
  - Array of step snapshots captured during execution.
- currentStep: number
  - Index of the currently selected step.
- error: string | null
  - Error message if parsing or execution fails.
- consoleOutput: ConsoleOutput[]
  - Console output entries for the current step.
- autoPlay: boolean
  - Whether automatic stepping is enabled.
- playSpeed: number
  - Delay between steps in milliseconds.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [types.ts](file://src/engine/stepper/types.ts#L69-L90)

### Action Methods
- setCode(code: string): void
  - Sets the current code and clears any previous error.
- runCode(): void
  - Parses the code, creates an interpreter, executes it, and populates steps.
- nextStep(): void
  - Advances to the next step if available.
- prevStep(): void
  - Moves to the previous step if available.
- goToStep(step: number): void
  - Jumps to a specific step index if within bounds.
- reset(): void
  - Clears execution state, resets to initial values.
- setAutoPlay(autoPlay: boolean): void
  - Enables or disables auto-play mode.
- setPlaySpeed(speed: number): void
  - Sets the step delay in milliseconds.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L67-L149)

### Selector Hooks
Selector hooks are thin wrappers around the store that extract specific parts of the current step state. They are designed to minimize re-renders by subscribing only to relevant slices.

- useCurrentStepState(): StepState | null
  - Returns the current step snapshot or null if no steps exist.
- useCallStack(): CallFrame[]
  - Returns the call stack frames for the current step.
- useExecutionContexts(): { contexts: ExecutionContext[], activeContextId: string }
  - Returns execution contexts and the active context identifier.
- useWebAPIs(): WebAPIOperation[]
  - Returns pending Web API operations for the current step.
- useTaskQueue(): Task[]
  - Returns macrotask queue items for the current step.
- useMicrotaskQueue(): Microtask[]
  - Returns microtask queue items for the current step.
- useEventLoopPhase(): EventLoopPhase
  - Returns the current phase of the event loop.
- useCurrentLine(): number
  - Returns the current line number in the source code.
- useHighlightedElements(): HighlightedElement[]
  - Returns elements to highlight visually for the current step.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)
- [types.ts](file://src/engine/stepper/types.ts#L3-L97)

## Architecture Overview
The store coordinates parsing, interpretation, and step recording. Components subscribe to the store and use selector hooks to render specific aspects of the runtime model.

```mermaid
sequenceDiagram
participant UI as "EditorControls.tsx"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser"
participant Interp as "Interpreter.ts"
participant Stepper as "StepState types.ts"
UI->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interp : new Interpreter(AST, code)
Interp->>Stepper : recordStep(...) for each execution step
Stepper-->>Interp : StepState[]
Interp-->>Store : steps[]
Store-->>UI : updates state (steps, currentStep, isRunning)
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Detailed Component Analysis

### Store Implementation
The store defines a typed state interface and implements actions that orchestrate parsing, execution, and state updates. It also exposes selector hooks for optimized rendering.

```mermaid
classDiagram
class VisualizerState {
+string code
+boolean isRunning
+StepState[] steps
+number currentStep
+string|null error
+ConsoleOutput[] consoleOutput
+boolean autoPlay
+number playSpeed
+setCode(code : string) void
+runCode() void
+nextStep() void
+prevStep() void
+goToStep(step : number) void
+reset() void
+setAutoPlay(autoPlay : boolean) void
+setPlaySpeed(playSpeed : number) void
}
class StepState {
+number stepNumber
+string description
+CallFrame[] callStack
+ExecutionContext[] executionContexts
+string activeContextId
+WebAPIOperation[] webAPIs
+Task[] taskQueue
+Microtask[] microtaskQueue
+number currentLine
+Node|null currentNode
+EventLoopPhase eventLoopPhase
+ConsoleOutput[] consoleOutput
+HighlightedElement[] highlightedElements
}
VisualizerState --> StepState : "manages"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

### Selector Hook Implementation
Selector hooks encapsulate access to the current step state and its substructures, enabling targeted re-renders.

```mermaid
flowchart TD
Start(["useCurrentStepState"]) --> Steps["Read steps from store"]
Steps --> Curr["Read currentStep from store"]
Curr --> Return["Return steps[currentStep] or null"]
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L153-L157)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)

### Practical Usage Examples

#### Using Store Actions in a Component
- Subscribe to state and actions via the store hook.
- Example: Toggling run/reset based on execution state and invoking actions accordingly.

References:
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L35)

#### Using Selector Hooks in Visualizer Panels
- Call Stack panel reads the current call stack frames.
- Execution Context panel reads contexts and active context ID.
- Web APIs panel reads pending Web API operations.
- Task Queue and Microtask Queue panels read their respective queues.
- Event loop phase, current line, and highlighted elements are accessed via dedicated selectors.

References:
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L79)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)

## Dependency Analysis
The store depends on:
- StepState and related types for runtime modeling
- Interpreter for capturing step snapshots
- UI components that consume selector hooks

```mermaid
graph LR
Store["visualizerStore.ts"] --> Types["types.ts"]
Store --> Interp["Interpreter.ts"]
Components["UI Components"] --> Store
Components --> Types
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L98-L139)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L98-L139)

## Performance Considerations
- Selector hooks isolate subscriptions to specific parts of the state, reducing unnecessary re-renders.
- The interpreter records immutable snapshots of runtime structures, enabling safe and efficient UI updates.
- Auto-play and speed controls allow tuning the visualization cadence for performance-sensitive environments.

## Troubleshooting Guide
Common issues and resolutions:
- No executable code found: The store sets an error and clears steps; ensure the code contains runnable statements.
- Parsing errors: Catch and display the error message; the store sets isRunning to false and clears execution state.
- Out-of-bounds navigation: goToStep validates indices and silently ignores invalid requests.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L97)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L125-L133)

## Conclusion
The Zustand store provides a robust foundation for the JavaScript Visualizer, offering a clear separation between state, actions, and selectors. The selector hooks enable efficient, component-specific rendering while the interpreter-driven step snapshots deliver accurate runtime visualization across call stacks, execution contexts, Web APIs, and queues.