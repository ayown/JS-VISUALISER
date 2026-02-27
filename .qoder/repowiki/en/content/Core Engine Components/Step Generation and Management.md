# Step Generation and Management

<cite>
**Referenced Files in This Document**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [App.tsx](file://src/App.tsx)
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
This document explains the Step Generation and Management system that captures and manages execution snapshots during JavaScript interpretation. It details how the interpreter records StepState snapshots at key execution points, how the step generator maintains the execution timeline, and how visualization components consume these steps to drive an educational interface. It also covers step numbering, indexing, step limits, and safety mechanisms, and describes the integration between steps and the visualizer.

## Project Structure
The step generation system spans three layers:
- Engine: The interpreter and step types define execution semantics and snapshot structure.
- Store: The visualizer store orchestrates execution lifecycle and step navigation.
- Components: Visualization components render the current step’s state to the UI.

```mermaid
graph TB
subgraph "Engine"
INT["Interpreter.ts"]
SG["StepGenerator.ts"]
TYPES["types.ts"]
end
subgraph "Store"
VS["visualizerStore.ts"]
end
subgraph "Components"
SD["StepDescription.tsx"]
CS["CallStack.tsx"]
EC["ExecutionContext.tsx"]
WA["WebAPIs.tsx"]
TQ["TaskQueue.tsx"]
MQ["MicrotaskQueue.tsx"]
EL["EventLoop.tsx"]
end
INT --> SG
INT --> TYPES
VS --> INT
VS --> TYPES
SD --> VS
CS --> VS
EC --> VS
WA --> VS
TQ --> VS
MQ --> VS
EL --> VS
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)

## Core Components
- StepState: The complete snapshot of execution at a given step, including call stack, execution contexts, queues, current line, event loop phase, console output, and highlighted elements.
- StepGenerator: Maintains an ordered list of StepState snapshots, assigns step numbers, and exposes navigation helpers.
- Interpreter: Drives execution, updates runtime state, and records snapshots via recordStep at meaningful moments.
- Visualizer Store: Coordinates parsing, execution, step storage, and navigation actions (next, previous, go to step).
- Visualization Components: Render the current step’s state to the UI, driven by selectors from the store.

Key responsibilities:
- StepState captures the interpreter’s state at each recorded moment.
- StepGenerator ensures deterministic step numbering and retrieval.
- Interpreter enforces safety limits and records steps for all major execution events.
- Store exposes navigation and playback controls to the UI.
- Components subscribe to the current step and render the educational view.

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)

## Architecture Overview
The system follows a unidirectional data flow:
- The store parses code and starts the interpreter.
- The interpreter evaluates nodes, updates runtime state, and records snapshots.
- The store persists steps and exposes the current step index.
- Visualization components read the current step and render the UI.

```mermaid
sequenceDiagram
participant UI as "UI Controls"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser"
participant Interp as "Interpreter.ts"
participant Steps as "StepGenerator.ts"
UI->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interp : new Interpreter(AST, code)
Interp->>Steps : addStep(initial "Program start")
loop Program statements
Interp->>Interp : evaluateNode()
Interp->>Steps : addStep(intermediate step)
end
Interp->>Interp : processEventLoop()
Interp->>Steps : addStep(final "Program complete")
Steps-->>Store : getSteps()
Store-->>UI : update steps, currentStep=0
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L9)

## Detailed Component Analysis

### StepState Structure and Snapshot Semantics
StepState encapsulates a complete snapshot of the interpreter’s state at a given point in execution. It includes:
- stepNumber: Sequential index assigned by the step generator.
- description: Human-readable description of the step.
- callStack: Frames representing function invocations.
- executionContexts: Scopes with variables and parent relationships.
- activeContextId: Identifier of the currently active scope.
- webAPIs: Pending Web API operations (e.g., timers).
- taskQueue and microtaskQueue: Macrotasks and microtasks awaiting execution.
- currentLine and currentNode: Position and AST node associated with the step.
- eventLoopPhase: Current phase of the event loop.
- consoleOutput: Collected console messages.
- highlightedElements: UI focus targets for animations.

StepState is designed to be serializable and immutable for rendering stability. The interpreter clones context maps and deep-copies arrays to avoid accidental mutations.

```mermaid
classDiagram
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
+Node currentNode
+EventLoopPhase eventLoopPhase
+ConsoleOutput[] consoleOutput
+HighlightedElement[] highlightedElements
}
class CallFrame {
+string id
+string functionName
+unknown[] args
+unknown returnValue
+string contextId
+boolean isAsync
+boolean isSuspended
}
class ExecutionContext {
+string id
+string type
+string name
+string parentId
+Map variables
}
class WebAPIOperation {
+string id
+string type
+string label
+number delay
+number elapsed
+string callback
+number startStep
}
class Task {
+string id
+string source
+string label
+string callback
}
class Microtask {
+string id
+string promiseId
+string type
+string label
+string callback
}
class ConsoleOutput {
+string type
+unknown[] args
+number timestamp
}
class HighlightedElement {
+string type
+string id
+string action
}
StepState --> CallFrame : "has many"
StepState --> ExecutionContext : "has many"
StepState --> WebAPIOperation : "has many"
StepState --> Task : "has many"
StepState --> Microtask : "has many"
StepState --> ConsoleOutput : "has many"
StepState --> HighlightedElement : "has many"
```

**Diagram sources**
- [types.ts](file://src/engine/stepper/types.ts#L4-L97)

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

### Step Generator and Timeline Management
The StepGenerator maintains a chronological list of steps and provides:
- addStep: Assigns stepNumber equal to the current length and appends the step.
- getSteps: Returns the entire timeline.
- getStepCount: Provides total step count.
- getLastStep: Retrieves the most recent step.
- clear: Resets the timeline.

Step numbering is implicit and deterministic: each added step receives the index equal to the number of steps before insertion. This enables reliable navigation and UI indexing.

```mermaid
flowchart TD
Start(["addStep(step)"]) --> SetIndex["Set step.stepNumber = steps.length"]
SetIndex --> Push["Push step into steps[]"]
Push --> End(["Done"])
```

**Diagram sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L9)

**Section sources**
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

### Interpreter Step Creation and Safety Limits
The interpreter drives step creation through recordStep, which:
- Enforces a hard step limit to prevent infinite loops.
- Captures the current interpreter state into a StepState snapshot.
- Assigns the stepNumber based on the current step count.
- Records the current line number and event loop phase.
- Clones execution contexts to ensure immutability.

Recorded events include:
- Program start and completion.
- Variable declarations and assignments.
- Function declarations, calls, and returns.
- Control flow (if/while/for).
- Expression evaluation and operator handling.
- Built-in function calls (console, setTimeout/setInterval).
- Promise creation, resolution, rejection, and chaining.
- Await expressions.
- Event loop ticks and transitions.

Safety mechanisms:
- A step counter prevents runaway execution.
- Loop iteration limits protect against tight loops.
- The store displays errors when no steps are produced.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Steps as "StepGenerator.ts"
Interp->>Interp : check stepCount vs MAX_STEPS
alt Limit reached
Interp-->>Interp : throw "Execution limit exceeded"
else Within limit
Interp->>Interp : build StepState snapshot
Interp->>Steps : addStep(step)
end
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L54-L56)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L54-L56)

### Step Navigation and UI Integration
The visualizer store manages:
- Running code and capturing steps.
- Navigating forward, backward, and jumping to arbitrary steps.
- Playback speed and auto-play controls.
- Exposing selectors for call stack, execution contexts, queues, event loop phase, current line, and highlighted elements.

Navigation actions:
- nextStep: Increments currentStep if not at the end.
- prevStep: Decrements currentStep if not at the beginning.
- goToStep: Jumps to a specific step index if valid.

Selectors:
- useCurrentStepState: Returns the current StepState.
- useCallStack, useExecutionContexts, useWebAPIs, useTaskQueue, useMicrotaskQueue, useEventLoopPhase, useCurrentLine, useHighlightedElements: Provide derived UI state.

```mermaid
sequenceDiagram
participant UI as "UI Controls"
participant Store as "visualizerStore.ts"
participant Comp as "Visualization Components"
UI->>Store : nextStep()
Store->>Store : update currentStep
Store-->>Comp : re-render with new currentStep
Comp->>Store : read current StepState
Comp-->>UI : render updated view
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L133)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L133)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)

### Visualization Components and Step Consumption
Each visualization component subscribes to the store and renders the current step’s state:
- StepDescription: Displays step number, total steps, current line, and progress bar.
- CallStack: Renders frames with active/suspended/async indicators.
- ExecutionContext: Shows variables from the active scope and parent scopes, with kind-based styling.
- WebAPIs: Shows pending timers with elapsed/delay progress.
- TaskQueue and MicrotaskQueue: List items with priority cues.
- EventLoop: Animated phase indicator reflecting the current event loop phase.

These components remain reactive to the current step and highlight relevant elements through the highlightedElements field.

```mermaid
graph LR
VS["visualizerStore.ts"] --> SD["StepDescription.tsx"]
VS --> CS["CallStack.tsx"]
VS --> EC["ExecutionContext.tsx"]
VS --> WA["WebAPIs.tsx"]
VS --> TQ["TaskQueue.tsx"]
VS --> MQ["MicrotaskQueue.tsx"]
VS --> EL["EventLoop.tsx"]
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)

**Section sources**
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)

## Dependency Analysis
The step generation system exhibits low coupling and high cohesion:
- Interpreter depends on StepGenerator and types for snapshot creation.
- Store orchestrates parsing, execution, and navigation.
- Components depend on store selectors for reactive rendering.
- No circular dependencies were observed among the analyzed files.

```mermaid
graph TB
INT["Interpreter.ts"] --> SG["StepGenerator.ts"]
INT --> TYPES["types.ts"]
VS["visualizerStore.ts"] --> INT
VS --> TYPES
SD["StepDescription.tsx"] --> VS
CS["CallStack.tsx"] --> VS
EC["ExecutionContext.tsx"] --> VS
WA["WebAPIs.tsx"] --> VS
TQ["TaskQueue.tsx"] --> VS
MQ["MicrotaskQueue.tsx"] --> VS
EL["EventLoop.tsx"] --> VS
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)

## Performance Considerations
- Snapshot cloning: The interpreter clones execution contexts and arrays to maintain immutable snapshots. While safe, this adds overhead proportional to the number of contexts and variables. Consider lazy cloning or structural sharing if memory becomes a concern.
- Step limits: The interpreter enforces a hard step cap and loop iteration caps to prevent long-running executions. Tune these limits based on typical code complexity.
- Rendering cost: Visualization components render lists of call frames, variables, and queues. Virtualization or pagination could improve performance for very large datasets.
- Serialization: The serializeValue utility avoids expensive operations for primitive values and truncates long strings. Keep this behavior to reduce rendering overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- No steps produced: The store sets an error when steps length equals zero after execution. Verify the code contains executable statements.
- Execution limit exceeded: The interpreter throws when stepCount exceeds the configured maximum. Simplify the code or review loops and recursion.
- Navigation boundaries: nextStep and prevStep are guarded by bounds checks. Ensure currentStep remains within [0, steps.length - 1].
- Empty queues or stacks: Components render empty states when their respective collections are empty. This is expected behavior for certain phases of execution.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L85)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L102-L121)

## Conclusion
The Step Generation and Management system provides a robust foundation for capturing and replaying JavaScript execution. StepState snapshots comprehensively model the interpreter’s state, StepGenerator maintains a deterministic timeline, and the visualizer store and components deliver an interactive educational experience. Safety mechanisms prevent infinite loops, while selectors enable efficient UI updates. Together, these pieces form a clear, extensible pipeline from execution to visualization.