# State Management

<cite>
**Referenced Files in This Document**
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [App.tsx](file://src/App.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)
- [package.json](file://package.json)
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
This document explains the Zustand-based state management system used by the JavaScript Execution Visualizer. It covers the store architecture, state structure (including execution state, UI state, and configuration), actions for controlling execution flow and step navigation, selector hooks for efficient component subscriptions, state update mechanisms, component integration patterns, and best practices for managing complex execution state. It also details how store state drives UI updates across the visualizer panels.

## Project Structure
The state management is centered around a single Zustand store that orchestrates parsing, interpretation, stepping, and visualization. Components subscribe to slices of state via selector hooks to minimize unnecessary re-renders. The store exposes both raw state and derived selectors for step-specific data.

```mermaid
graph TB
subgraph "Store Layer"
VS["visualizerStore.ts<br/>Zustand Store"]
Types["types.ts<br/>StepState & Types"]
end
subgraph "UI Layer"
App["App.tsx<br/>Root App"]
Layout["VisualizerLayout.tsx<br/>Main Layout"]
Editor["EditorControls.tsx<br/>Editor Controls"]
KS["useKeyboardShortcuts.ts<br/>Keyboard Shortcuts"]
Panels["Panels:<br/>CallStack.tsx<br/>ExecutionContext.tsx<br/>EventLoop.tsx<br/>WebAPIs.tsx<br/>TaskQueue.tsx<br/>MicrotaskQueue.tsx<br/>ConsoleOutput.tsx<br/>StepDescription.tsx"]
end
App --> VS
Layout --> VS
Editor --> VS
KS --> VS
Panels --> VS
VS --> Types
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L72-L102)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L16)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L4-L43)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L6)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L7)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L5)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L6)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L6)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L6)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L6)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L6)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L72-L102)

## Core Components
- Zustand store: Defines state shape, initialization, actions, and selector hooks.
- Engine types: Define the StepState and related runtime structures captured at each execution step.
- UI components: Subscribe to store via selector hooks and render visualizations.

Key store responsibilities:
- Manage code input and reset state.
- Drive execution lifecycle: parse → interpret → step generation → step navigation.
- Track execution progress: current step index, total steps, console output.
- Provide speed and autoplay configuration.
- Expose derived selectors for step-scoped UI data.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Architecture Overview
The store encapsulates the entire execution pipeline. Components subscribe to either global state (e.g., console output) or derived selectors (e.g., current step’s call stack) to render visualizations. Keyboard shortcuts and editor controls trigger actions that mutate the store, which in turn triggers re-renders in subscribed components.

```mermaid
sequenceDiagram
participant User as "User"
participant Editor as "EditorControls.tsx"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser"
participant Interpreter as "Interpreter"
participant Types as "types.ts"
User->>Editor : Click "Run"
Editor->>Store : runCode()
Store->>Store : read code
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interpreter : new Interpreter(AST, code)
Interpreter-->>Store : steps (StepState[])
Store->>Store : set steps, currentStep=0, isRunning=true, consoleOutput
Note over Store : Components subscribed via selector hooks re-render
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L29)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Detailed Component Analysis

### Store State and Actions
The store defines a single state slice with:
- Code and error handling
- Execution state: running flag, steps array, current step index
- Console output
- Navigation actions: run, next, previous, go to step, reset
- Playback configuration: autoplay toggle and play speed

Actions:
- runCode: parses code, constructs interpreter, executes to produce steps, initializes UI state
- nextStep/prevStep/goToStep: navigate current step and update console output
- reset: clears execution state and resets UI
- setAutoPlay/setPlaySpeed: configure playback behavior

Selector hooks:
- useCurrentStepState: returns current StepState snapshot
- useCallStack/useExecutionContexts/useWebAPIs/useTaskQueue/useMicrotaskQueue/useEventLoopPhase/useCurrentLine/useHighlightedElements: derive UI-focused slices from current step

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
VisualizerState --> StepState : "contains"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

### Step Navigation and Execution Flow
Navigation actions enforce bounds and update console output alongside step transitions. The run action validates generated steps and sets up the initial state.

```mermaid
flowchart TD
Start(["runCode"]) --> Parse["Parse code"]
Parse --> Interpret["Create interpreter and execute"]
Interpret --> StepsLen{"Steps length > 0?"}
StepsLen --> |No| SetError["Set error and isRunning=false"]
StepsLen --> |Yes| InitState["Set steps, currentStep=0,<br/>isRunning=true, consoleOutput[0]"]
InitState --> EndRun(["Ready"])
Next(["nextStep"]) --> CheckNext{"currentStep < steps.length-1?"}
CheckNext --> |No| EndNext(["No-op"])
CheckNext --> |Yes| UpdateNext["currentStep++, update consoleOutput"]
Prev(["prevStep"]) --> CheckPrev{"currentStep > 0?"}
CheckPrev --> |No| EndPrev(["No-op"])
CheckPrev --> |Yes| UpdatePrev["currentStep--, update consoleOutput"]
GoTo(["goToStep(step)"]) --> Bounds{"0 <= step < steps.length?"}
Bounds --> |No| EndGoTo(["No-op"])
Bounds --> |Yes| UpdateGoTo["currentStep=step, update consoleOutput"]
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L133)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L133)

### Selector Hooks and Component Subscriptions
Selector hooks enable fine-grained subscriptions to avoid unnecessary re-renders. Components subscribe to only the data they need.

- Global subscriptions: Console output and error state
- Derived subscriptions: Current step snapshot and per-panel slices (call stack, execution contexts, queues, event loop phase, current line, highlighted elements)

```mermaid
graph LR
VS["visualizerStore.ts<br/>useVisualizerStore(...)"] --> CS["CallStack.tsx<br/>useCallStack()"]
VS --> EC["ExecutionContext.tsx<br/>useExecutionContexts()"]
VS --> EL["EventLoop.tsx<br/>useEventLoopPhase()"]
VS --> WA["WebAPIs.tsx<br/>useWebAPIs()"]
VS --> TQ["TaskQueue.tsx<br/>useTaskQueue()"]
VS --> MQ["MicrotaskQueue.tsx<br/>useMicrotaskQueue()"]
VS --> CO["ConsoleOutput.tsx<br/>consoleOutput"]
VS --> SD["StepDescription.tsx<br/>useCurrentStepState()"]
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L6)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L7)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L5)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L6)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L6)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L6)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L6)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L6)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L6)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L7)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L5)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L6)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L6)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L6)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L6)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L6)

### Component Integration Patterns
- Root app subscribes to error state to display banner messages.
- Editor controls and keyboard shortcuts drive actions that mutate store state.
- Visualizer layout composes multiple panels, each subscribing to its derived data slice.
- Console panel subscribes to global console output for live logging.

```mermaid
sequenceDiagram
participant App as "App.tsx"
participant Editor as "EditorControls.tsx"
participant KS as "useKeyboardShortcuts.ts"
participant Store as "visualizerStore.ts"
participant Panels as "Visualizer Panels"
App->>Store : subscribe(error)
Editor->>Store : runCode()/nextStep()/prevStep()/reset()
KS->>Store : nextStep()/prevStep()/runCode()/reset()
Store-->>App : error change triggers banner
Store-->>Panels : currentStep/consoleOutput changes trigger renders
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L31-L36)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L16)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L4-L43)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)

**Section sources**
- [App.tsx](file://src/App.tsx#L31-L36)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L16)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L4-L43)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L72-L102)

### Best Practices for Managing Complex Execution State
- Keep UI state minimal: only subscribe to the parts of state needed by each component.
- Derive UI data via selector hooks to avoid recomputing expensive transforms in components.
- Enforce bounds in navigation actions to prevent invalid indices.
- Initialize console output from the first step to keep UI synchronized.
- Centralize error handling in actions to surface meaningful messages to users.
- Use reset to clear execution artifacts when switching examples or restarting runs.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L149)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L200)

## Dependency Analysis
The store depends on engine types for StepState and related structures. UI components depend on the store via selector hooks. Keyboard shortcuts and editor controls act as action triggers.

```mermaid
graph TB
VS["visualizerStore.ts"] --> Types["types.ts"]
Editor["EditorControls.tsx"] --> VS
KS["useKeyboardShortcuts.ts"] --> VS
Panels["Visualizer Panels"] --> VS
App["App.tsx"] --> VS
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L5)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L5)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L5)
- [App.tsx](file://src/App.tsx#L1-L7)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L5)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [package.json](file://package.json#L12-L20)

## Performance Considerations
- Prefer selector hooks to subscribe to small slices of state rather than the entire store.
- Avoid heavy computations inside components; derive data in selectors or actions.
- Keep steps arrays reasonably sized; long executions may increase memory usage.
- Use autoplay and speed controls judiciously to balance responsiveness and fidelity.
- Ensure console output updates are incremental and avoid large payloads per step.

## Troubleshooting Guide
Common issues and resolutions:
- No executable code found: The run action sets an error and clears steps; check the code example or syntax.
- Navigation disabled: Ensure the current step index is within bounds before enabling next/previous buttons.
- Console output missing: Verify that the current step’s console output is being set during navigation.
- Autoplay not working: Confirm autoplay toggle and speed are configured; ensure the store is updating current step in response to timers.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L97)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L133)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L20-L21)

## Conclusion
The Zustand store provides a clean, centralized mechanism for managing the visualizer’s execution state and driving UI updates across panels. By combining global state subscriptions with derived selector hooks, the system achieves efficient rendering and maintainable component integration. Following the outlined best practices ensures predictable behavior and scalability as the visualizer evolves.