# API Reference

<cite>
**Referenced Files in This Document**
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [codeExamples.ts](file://src/utils/codeExamples.ts)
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
10. [Appendices](#appendices)

## Introduction
This document provides a comprehensive API reference for the JavaScript Execution Visualizer. It covers:
- Zustand store API: state properties, actions, and selector hooks
- JavaScript interpreter API: execution lifecycle and runtime behavior
- Parser API: AST generation and parsing utilities
- Component APIs: props, events, and customization options
- Practical usage patterns and examples

## Project Structure
The application is organized around a central Zustand store that orchestrates parsing, interpretation, and visualization. The interpreter generates step snapshots used by React components to render the visualizer panels.

```mermaid
graph TB
subgraph "Store Layer"
VS["useVisualizerStore<br/>State + Actions + Selectors"]
end
subgraph "Engine"
AP["parseCode()<br/>Parser API"]
INT["Interpreter<br/>execute(), runtime"]
ST["StepState + Types"]
end
subgraph "UI Components"
CE["CodeEditor"]
EC["EditorControls"]
VL["VisualizerLayout"]
CS["CallStack"]
EX["ExecutionContext"]
WA["WebAPIs"]
TQ["TaskQueue"]
end
VS --> AP
VS --> INT
INT --> ST
VS --> ST
CE --> VS
EC --> VS
VL --> VS
CS --> VS
EX --> VS
WA --> VS
TQ --> VS
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [types.ts](file://src/engine/stepper/types.ts#L76-L97)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L79)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L142)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)

## Core Components

### Zustand Store API (useVisualizerStore)
The store defines the entire application state and actions. It also exposes selector hooks for efficient rendering.

- State properties
  - code: string
  - isRunning: boolean
  - steps: StepState[]
  - currentStep: number
  - error: string | null
  - consoleOutput: ConsoleOutput[]
  - autoPlay: boolean
  - playSpeed: number

- Actions
  - setCode(code: string): void
  - runCode(): void
  - nextStep(): void
  - prevStep(): void
  - goToStep(step: number): void
  - reset(): void
  - setAutoPlay(autoPlay: boolean): void
  - setPlaySpeed(speed: number): void

- Selector hooks
  - useCurrentStepState(): StepState | null
  - useCallStack(): CallFrame[]
  - useExecutionContexts(): { contexts: ExecutionContext[]; activeContextId: string }
  - useWebAPIs(): WebAPIOperation[]
  - useTaskQueue(): Task[]
  - useMicrotaskQueue(): Microtask[]
  - useEventLoopPhase(): EventLoopPhase
  - useCurrentLine(): number
  - useHighlightedElements(): HighlightedElement[]

Usage pattern
- Initialize default code and run the visualizer via runCode().
- Navigate steps using nextStep(), prevStep(), or goToStep().
- Control playback with setAutoPlay() and setPlaySpeed().
- Observe runtime state via selector hooks in components.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

### Parser API
The parser converts JavaScript code into an Abstract Syntax Tree (AST) suitable for the interpreter.

- Functions
  - parseCode(code: string): Program
    - Throws on syntax errors
  - tryParse(code: string): { ast: Program; error: null } | { ast: null; error: string }

Behavior
- Uses Acorn with ECMAScript 2022, script source type, and location/range tracking.
- Allows await outside functions and return outside functions for educational scenarios.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)

### Interpreter API
The interpreter executes the AST and produces a sequence of step snapshots.

- Class
  - Interpreter(ast: Program, code: string)
    - Initializes global context and environment
  - execute(): StepState[]
    - Runs statements, processes event loop, records steps
  - evaluateNode(node: Node): unknown
  - evaluateExpression(node: Node): unknown

Runtime behavior highlights
- Tracks call stack, execution contexts, and variable bindings.
- Manages Web APIs, task queue, microtask queue, and event loop phases.
- Records console output per step.
- Enforces step limits and loop iteration caps for safety.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L767-L800)

### Step State and Types
StepState captures a complete snapshot of execution at each step.

- Interfaces and types
  - CallFrame: function invocation metadata
  - ExecutionContext: scope with variables
  - WebAPIOperation: timer and API operations
  - Task: macrotask items
  - Microtask: microtask items
  - EventLoopPhase: phase enumeration
  - ConsoleOutput: logged messages
  - StepState: snapshot of execution
  - HighlightedElement: UI focus targets
  - Utilities: createId(), serializeValue(), cloning helpers

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L3-L175)

## Architecture Overview
The store orchestrates parsing and interpretation, then exposes step snapshots consumed by UI components.

```mermaid
sequenceDiagram
participant UI as "EditorControls"
participant Store as "useVisualizerStore"
participant Parser as "parseCode()"
participant Interp as "Interpreter"
participant Steps as "StepState[]"
UI->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : Program (AST)
Store->>Interp : new Interpreter(AST, code)
Interp->>Interp : execute()
Interp-->>Store : Steps (StepState[])
Store-->>UI : update state (steps, currentStep, isRunning)
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

## Detailed Component Analysis

### Zustand Store: Actions and Selectors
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
+setCode(code)
+runCode()
+nextStep()
+prevStep()
+goToStep(step)
+reset()
+setAutoPlay(autoPlay)
+setPlaySpeed(playSpeed)
}
class StoreSelectors {
+useCurrentStepState()
+useCallStack()
+useExecutionContexts()
+useWebAPIs()
+useTaskQueue()
+useMicrotaskQueue()
+useEventLoopPhase()
+useCurrentLine()
+useHighlightedElements()
}
VisualizerState <.. StoreSelectors : "consumes"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

### Parser API: AST Generation and Error Handling
```mermaid
flowchart TD
Start(["parseCode(code)"]) --> TryParse["Acorn.parse with options"]
TryParse --> ParseOk{"Parse success?"}
ParseOk --> |Yes| ReturnAST["Return Program (AST)"]
ParseOk --> |No| ThrowErr["Throw SyntaxError with message"]
ReturnAST --> End(["Done"])
ThrowErr --> End
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)

### Interpreter: Execution Lifecycle and Event Loop
```mermaid
flowchart TD
Init(["Interpreter constructor"]) --> SetupEnv["Setup global context and env"]
SetupEnv --> Exec(["execute()"])
Exec --> RecordStart["recordStep('Program start')"]
RecordStart --> ForBody["Iterate AST body"]
ForBody --> EvalNode["evaluateNode(stmt)"]
EvalNode --> RecordMid["recordStep(...)"]
RecordMid --> LoopCheck{"More statements?"}
LoopCheck --> |Yes| ForBody
LoopCheck --> |No| ProcessEL["processEventLoop()"]
ProcessEL --> RecordEnd["recordStep('Program complete')"]
RecordEnd --> ReturnSteps["return steps"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L76)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)

### Component APIs

#### CodeEditor
Props and behavior
- Controlled editor bound to store’s code
- Highlights current line during execution
- Disables editing while running

Events and customization
- onChange(value: string) -> setCode(value)
- onMount(editor) -> retain reference for decorations
- Options include language, theme, fonts, read-only flag

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L79)

#### EditorControls
Props and behavior
- Buttons to run/reset, navigate steps, and select examples
- Displays current step count when running

Events
- onClick handlers for run/reset, previous, next
- Example dropdown selection updates code and resets state

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L142)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

#### VisualizerLayout
Props and behavior
- Renders a welcome screen when not running
- Shows step description and visualization panels when running

Panels
- CallStack, ExecutionContext, EventLoop, WebAPIs, TaskQueue, MicrotaskQueue, ConsoleOutput

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)

#### CallStack
Props and behavior
- Displays frames in LIFO order
- Highlights the active frame
- Shows arguments, return values, and async/suspended indicators

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)

#### ExecutionContext
Props and behavior
- Renders variables from active context and ancestors
- Shows variable kinds (var, let, const, param) and serialized values
- Excludes built-ins like console and undefined

**Section sources**
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [types.ts](file://src/engine/stepper/types.ts#L128-L161)

#### WebAPIs
Props and behavior
- Lists pending Web API operations (e.g., setTimeout)
- Shows elapsed vs delay and progress bars
- Displays callback labels

**Section sources**
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)

#### TaskQueue
Props and behavior
- Lists macrotasks (e.g., timeout callbacks)
- Highlights the first task and indicates timing

**Section sources**
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)

## Dependency Analysis
The store depends on the parser and interpreter to produce step snapshots. Components consume the store via selector hooks.

```mermaid
graph LR
VS["useVisualizerStore"] --> AP["parseCode()"]
VS --> INT["Interpreter"]
INT --> ST["StepState + Types"]
VS --> ST
CE["CodeEditor"] --> VS
EC["EditorControls"] --> VS
VL["VisualizerLayout"] --> VS
CS["CallStack"] --> VS
EX["ExecutionContext"] --> VS
WA["WebAPIs"] --> VS
TQ["TaskQueue"] --> VS
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L3-L4)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L3)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L13)
- [types.ts](file://src/engine/stepper/types.ts#L1-L12)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L4)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L4)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L10)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L3)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L4)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L3)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L3)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L6)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L13)
- [types.ts](file://src/engine/stepper/types.ts#L1-L12)

## Performance Considerations
- Step limits: The interpreter enforces a maximum number of steps and loop iterations to prevent infinite loops.
- Serialization: Value serialization avoids heavy object cloning and truncates long outputs.
- Rendering: Selector hooks minimize re-renders by subscribing to specific slices of state.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions
- Syntax errors during parsing
  - The parser throws descriptive errors; the store displays them in the error field.
- No executable code found
  - The store sets an error and resets execution state.
- Infinite loops or excessive steps
  - The interpreter stops with a safety error; refactor the code to avoid tight loops.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L25-L30)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L96)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)

## Conclusion
This API reference documents the store, parser, interpreter, and UI components that power the JavaScript Execution Visualizer. Use the store actions to drive execution, the parser to generate ASTs, the interpreter to compute step snapshots, and the components to visualize runtime behavior.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Practical Usage Patterns and Examples

- Run code and step through execution
  - Set code via setCode()
  - Start execution with runCode()
  - Navigate with nextStep(), prevStep(), goToStep(step)
  - Reset with reset()

- Playback control
  - Toggle auto-play with setAutoPlay(true/false)
  - Adjust speed with setPlaySpeed(milliseconds)

- Inspect runtime state
  - Use selector hooks to access call stack, execution contexts, Web APIs, queues, and console output

- Load example code
  - Use EditorControls to select examples from codeExamples

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L67-L149)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L31-L35)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)