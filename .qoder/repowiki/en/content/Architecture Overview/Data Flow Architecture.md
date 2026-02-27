# Data Flow Architecture

<cite>
**Referenced Files in This Document**
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [App.tsx](file://src/App.tsx)
- [main.tsx](file://src/main.tsx)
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

## Introduction
This document explains the complete data flow architecture of the JS Visualizer system. It traces the user input from the CodeEditor through the interpreter engine to state updates and UI rendering. It details the reactive data flow using the Zustand store, how execution state propagates to visualization components, and the step-by-step execution model. It also covers bidirectional data flow for user interactions, keyboard shortcuts integration, and auto-play functionality, along with data transformation, state normalization, error propagation, performance optimization strategies, and data consistency guarantees.

## Project Structure
The application follows a React + TypeScript architecture with a clear separation of concerns:
- Store: Centralized state management via Zustand
- Engine: Parsing, interpretation, and step generation
- Components: Editor and visualization panels with animated UI
- Hooks: Cross-cutting concerns like keyboard shortcuts
- Utilities: Example code and helpers

```mermaid
graph TB
subgraph "UI Layer"
App["App.tsx"]
Editor["CodeEditor.tsx"]
Controls["EditorControls.tsx"]
Layout["VisualizerLayout.tsx"]
Panels["CallStack.tsx<br/>ExecutionContext.tsx<br/>EventLoop.tsx<br/>WebAPIs.tsx<br/>TaskQueue.tsx<br/>MicrotaskQueue.tsx"]
end
subgraph "State Layer"
Store["visualizerStore.ts"]
end
subgraph "Engine Layer"
Parser["AcornParser.ts"]
Interp["Interpreter.ts"]
Steps["StepGenerator.ts"]
Types["types.ts"]
end
App --> Editor
App --> Controls
App --> Layout
Layout --> Panels
Editor --> Store
Controls --> Store
Store --> Interp
Store --> Parser
Interp --> Steps
Steps --> Store
Store --> Panels
Store --> Editor
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [main.tsx](file://src/main.tsx#L1-L11)
- [App.tsx](file://src/App.tsx#L1-L60)

## Core Components
- Zustand Store: Holds code, execution state, steps, current step index, console output, and auto-play settings. Provides actions to run, step forward/backward, jump to a step, reset, and adjust auto-play speed.
- Parser: Converts user code into an AST using Acorn with strict parsing options.
- Interpreter: Drives execution, records step snapshots, manages call stacks, execution contexts, Web APIs, task/microtask queues, and console output.
- Step Generator: Produces ordered step snapshots for deterministic playback.
- Visualization Components: Render the current step’s state (call stack, execution contexts, event loop phase, Web APIs, queues, console output) reactively from the store.

Key reactive selectors extract normalized subsets of the current step for efficient component updates.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

## Architecture Overview
The system implements a unidirectional data flow with reactive downstream rendering:
- User input enters via CodeEditor and EditorControls.
- The store orchestrates parsing and execution, producing a sequence of immutable step snapshots.
- Visualization components subscribe to normalized slices of the current step and render accordingly.
- Bidirectional interactions (keyboard shortcuts, step navigation) update the store, triggering re-rendering.

```mermaid
sequenceDiagram
participant User as "User"
participant Editor as "CodeEditor.tsx"
participant Controls as "EditorControls.tsx"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Interp as "Interpreter.ts"
participant Steps as "StepGenerator.ts"
participant UI as "Visualization Components"
User->>Editor : Edit code
Editor->>Store : setCode(code)
User->>Controls : Click Run/Reset/Next/Prev
Controls->>Store : runCode()/reset()/nextStep()/prevStep()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interp : new Interpreter(AST, code)
Interp->>Steps : execute() -> recordStep(...) per node
Steps-->>Store : steps[]
Store-->>UI : subscribers receive new step slice
UI-->>User : Rendered visualization
```

**Diagram sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L17)

## Detailed Component Analysis

### Data Flow: CodeEditor to Store to Interpreter to UI
- CodeEditor binds to the store’s code and current line. While running, it highlights the active line and prevents editing.
- EditorControls triggers run/reset/step actions; step navigation is gated by isRunning and bounds.
- The store parses code into an AST and constructs an Interpreter, which executes statements and records steps.
- Visualization components subscribe to normalized slices of the current step and render.

```mermaid
flowchart TD
A["User edits code in CodeEditor"] --> B["setCode(code) in store"]
C["User clicks Run in EditorControls"] --> D["runCode() in store"]
D --> E["parseCode(code)"]
E --> F["new Interpreter(ast, code)"]
F --> G["execute() -> recordStep(...) per node"]
G --> H["steps[] populated"]
H --> I["UI subscribes to current step slice"]
I --> J["Components render state"]
```

**Diagram sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L29)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

### Reactive Data Flow with Zustand
- The store exposes normalized selectors (e.g., useCallStack, useExecutionContexts, useEventLoopPhase) that compute derived state from the current step.
- Components subscribe to these selectors, minimizing re-renders and ensuring consistent UI updates.
- Auto-play toggles and speed adjustments are stored independently and can drive external timers to advance steps.

```mermaid
classDiagram
class Store {
+code : string
+isRunning : boolean
+steps : StepState[]
+currentStep : number
+error : string|null
+consoleOutput : ConsoleOutput[]
+autoPlay : boolean
+playSpeed : number
+runCode()
+nextStep()
+prevStep()
+goToStep(step)
+reset()
+setAutoPlay(autoPlay)
+setPlaySpeed(speed)
}
class Selectors {
+useCallStack()
+useExecutionContexts()
+useEventLoopPhase()
+useTaskQueue()
+useMicrotaskQueue()
+useWebAPIs()
+useCurrentLine()
+useHighlightedElements()
}
Store --> Selectors : "exposes"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

### Step-by-Step Execution Model
- The interpreter traverses the AST, evaluating nodes and recording snapshots at meaningful transitions.
- Each snapshot captures call stack, execution contexts, active context ID, Web APIs, task/microtask queues, current line, event loop phase, console output, and highlighted elements.
- The step generator assigns monotonically increasing step numbers and persists immutable snapshots.

```mermaid
flowchart TD
S0["Initial step recorded"] --> S1["Evaluate statements in AST"]
S1 --> S2{"Node type?"}
S2 --> |VariableDeclaration| VD["Create variable in active context"]
S2 --> |FunctionDeclaration| FD["Store function reference with closure"]
S2 --> |ExpressionStatement| ES["Evaluate expression"]
S2 --> |IfStatement| IF["Evaluate condition and branch"]
S2 --> |While/For| LOOP["Iterate with safety limits"]
S2 --> |CallExpression| CE["Handle built-ins or function calls"]
S2 --> |ReturnStatement| RET["Record return and propagate"]
S1 --> EL["Process event loop until async work complete"]
EL --> SF["Final step recorded"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

### Bidirectional Data Flow: User Interactions and Shortcuts
- Keyboard shortcuts integrate with the store to navigate steps and toggle execution lifecycle.
- EditorControls provides explicit buttons for run/reset/step navigation and example loading.
- CodeEditor disables editing during execution and highlights the current line.

```mermaid
sequenceDiagram
participant User as "User"
participant Shortcuts as "useKeyboardShortcuts.ts"
participant Store as "visualizerStore.ts"
participant Editor as "CodeEditor.tsx"
participant Controls as "EditorControls.tsx"
User->>Shortcuts : Press keys (Ctrl+Enter, Arrow keys, Escape)
Shortcuts->>Store : runCode()/reset()/nextStep()/prevStep()
Store-->>Editor : isRunning, currentLine
Editor->>Editor : Update decorations and reveal line
Controls->>Store : runCode()/reset()/nextStep()/prevStep()
Store-->>Controls : isRunning, currentStep, steps.length
```

**Diagram sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L4-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L145)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L20-L29)

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L4-L50)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L143)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)

### Auto-Play Functionality
- Auto-play is controlled by the store’s autoPlay flag and playSpeed setting.
- External timers can poll the store to trigger nextStep() at intervals determined by playSpeed.
- Auto-play is independent from manual stepping; it does not interfere with keyboard or button navigation.

```mermaid
flowchart TD
AP["Auto-play enabled?"] --> |Yes| T["Timer tick (playSpeed interval)"]
T --> NS["nextStep()"]
NS --> ST["Update currentStep and consoleOutput"]
ST --> UI["Re-render components"]
AP --> |No| UI
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L27-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L147-L149)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L147-L149)

### Data Transformation and Normalization
- The interpreter clones execution contexts and deep-copies arrays to ensure immutable snapshots.
- Values are serialized for display using a dedicated serializer that handles primitives, objects, arrays, functions, and promises.
- Console output is accumulated per step and synchronized with the current step index.

```mermaid
flowchart TD
RAW["Raw runtime state"] --> CLONE["Clone contexts and arrays"]
CLONE --> SNAP["Build StepState snapshot"]
SNAP --> SER["Serialize values for UI"]
SER --> STORE["Persist in steps[]"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L111-L131)
- [types.ts](file://src/engine/stepper/types.ts#L163-L175)
- [types.ts](file://src/engine/stepper/types.ts#L127-L161)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L111-L131)
- [types.ts](file://src/engine/stepper/types.ts#L127-L161)

### Error Propagation and Recovery
- Parsing errors are caught and surfaced as user-facing messages in the store.
- Runtime errors (e.g., execution limits, invalid operations) are captured and stored as error state, halting execution and clearing steps.
- The UI displays the error banner when present.

```mermaid
flowchart TD
P["parseCode(code)"] --> |throws| PE["Catch and set error"]
R["runCode()"] --> |throws| RE["Catch and set error"]
PE --> UI["Render error banner"]
RE --> UI
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L97)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L97)

### Visualization Rendering Pipeline
- VisualizerLayout conditionally renders a welcome screen or the visualization grid based on isRunning.
- Each panel subscribes to normalized slices of the current step:
  - CallStack: frames and metadata
  - ExecutionContext: active context and variable table
  - EventLoop: current phase with animated visualization
  - WebAPIs: pending timers with progress bars
  - TaskQueue and MicrotaskQueue: pending callbacks
  - ConsoleOutput: logged messages
- CodeEditor highlights the current line and reveals it in the viewport.

```mermaid
graph LR
Store["Store: steps[currentStep]"] --> CS["CallStack.tsx"]
Store --> EC["ExecutionContext.tsx"]
Store --> EL["EventLoop.tsx"]
Store --> WA["WebAPIs.tsx"]
Store --> TQ["TaskQueue.tsx"]
Store --> MQ["MicrotaskQueue.tsx"]
Store --> CO["ConsoleOutput.tsx"]
Store --> CE["CodeEditor.tsx"]
```

**Diagram sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L68)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L68)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L80)

### Example Integration
- Example code snippets are loaded via EditorControls, replacing the current code and resetting execution state.
- This enables quick experimentation and consistent reproducibility.

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L31-L35)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Dependency Analysis
The system exhibits low coupling and high cohesion:
- Store depends on Parser and Interpreter to produce immutable steps.
- Components depend only on normalized selectors, reducing coupling to store internals.
- StepGenerator encapsulates step numbering and retrieval, isolating concerns.

```mermaid
graph TB
Store["visualizerStore.ts"] --> Parser["AcornParser.ts"]
Store --> Interp["Interpreter.ts"]
Interp --> Steps["StepGenerator.ts"]
Steps --> Types["types.ts"]
Store --> UI["Visualization Components"]
UI --> Types
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L3-L4)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L3-L4)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)

## Performance Considerations
- Immutable snapshots: Cloning contexts and arrays ensures referential transparency and predictable re-renders. Consider memoizing expensive serializations if rendering performance becomes a bottleneck.
- Step limits: Built-in safeguards prevent infinite loops and excessive iterations; tune MAX_STEPS and loop iteration caps as needed.
- Selector granularity: Using narrow selectors reduces unnecessary re-renders; keep normalized slices minimal and focused.
- Auto-play throttling: Cap playSpeed to avoid overwhelming the UI; consider debouncing rapid key presses.
- Editor decorations: Updating decorations is lightweight, but avoid frequent re-mounts; reuse editor instances and delta decorations.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Syntax errors: Parsing failures surface as error messages; check the banner and fix syntax before re-running.
- Runtime errors: Exceeding step or loop limits throws exceptions; simplify code or add early returns.
- No steps generated: Empty code or unreachable statements yield no steps; ensure executable statements exist.
- UI not updating: Verify components subscribe to the correct normalized selector and that isRunning is set appropriately.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L25-L30)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L84)

## Conclusion
The JS Visualizer employs a clean, reactive architecture where user input flows through the store to the interpreter, generating immutable step snapshots consumed by visualization components. The system balances correctness and performance via immutability, granular selectors, and bounded execution. Bidirectional interactions (keyboard shortcuts, controls, auto-play) integrate seamlessly, while error handling ensures robust user feedback. This design supports extensibility and maintainability for future enhancements.