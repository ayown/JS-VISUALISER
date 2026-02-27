# Architecture Overview

<cite>
**Referenced Files in This Document**
- [App.tsx](file://src/App.tsx)
- [main.tsx](file://src/main.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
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
This document describes the architecture of the JS Visualizer system, a React-based application that visualizes JavaScript execution step-by-step. The system follows a layered architecture separating UI components, state management, execution engine, and visualization modules. It integrates with Monaco Editor for editing, Zustand for state management, and Acorn for parsing. The design emphasizes clear separation of concerns, enabling developers to understand how user input flows through the interpreter to produce stepwise visualizations.

## Project Structure
The project is organized into distinct layers:
- Presentation Layer: React components for editor and visualization panels
- State Management Layer: Zustand store managing execution state and UI state
- Engine Layer: Parser (Acorn), interpreter (custom), and step generator
- Visualization Layer: Individual components rendering execution state

```mermaid
graph TB
subgraph "Presentation Layer"
UI_App["App.tsx"]
UI_Editor["CodeEditor.tsx"]
UI_Controls["EditorControls.tsx"]
UI_Layout["VisualizerLayout.tsx"]
UI_Components["CallStack.tsx<br/>ExecutionContext.tsx<br/>WebAPIs.tsx<br/>TaskQueue.tsx<br/>MicrotaskQueue.tsx<br/>EventLoop.tsx<br/>ConsoleOutput.tsx<br/>StepDescription.tsx"]
end
subgraph "State Management Layer"
Store["visualizerStore.ts"]
end
subgraph "Engine Layer"
Parser["AcornParser.ts"]
Interpreter["Interpreter.ts"]
StepGen["StepGenerator.ts"]
Types["types.ts"]
end
UI_App --> UI_Editor
UI_App --> UI_Controls
UI_App --> UI_Layout
UI_Layout --> UI_Components
UI_Editor --> Store
UI_Controls --> Store
Store --> Parser
Store --> Interpreter
Interpreter --> StepGen
Interpreter --> Types
UI_Components --> Store
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [main.tsx](file://src/main.tsx#L1-L11)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)

## Core Components
- App: Top-level React component orchestrating header, editor panel, and visualizer panel.
- visualizerStore: Centralized state managed by Zustand, encapsulating code, execution state, steps, console output, and actions to run, step forward/backward, go to step, and reset.
- AcornParser: Parses JavaScript code into an AST using Acorn with modern ECMAScript features enabled.
- Interpreter: Executes the AST, simulates JavaScript runtime (call stack, execution contexts, Web APIs, queues, event loop), and records step snapshots via StepGenerator.
- StepGenerator: Produces ordered step snapshots of execution state.
- Visualization Components: Modular React components rendering call stack, execution contexts, Web APIs, task/microtask queues, event loop, console output, and step descriptions.

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Architecture Overview
The system follows a layered architecture:
- Presentation Layer: UI components render state from the store and capture user interactions.
- State Management Layer: Zustand store coordinates parsing, interpretation, and step navigation.
- Engine Layer: Parser produces AST; interpreter evaluates nodes and advances the event loop; step generator captures immutable snapshots.
- Visualization Layer: Components subscribe to store slices and render execution state.

```mermaid
graph TB
UI["UI Components<br/>CodeEditor.tsx<br/>EditorControls.tsx<br/>VisualizerLayout.tsx"] --> Store["Zustand Store<br/>visualizerStore.ts"]
Store --> Parser["AcornParser.ts"]
Store --> Interp["Interpreter.ts"]
Interp --> Gen["StepGenerator.ts"]
Interp --> Types["types.ts"]
Store --> UI
UI --> Mon["Monaco Editor"]
Store --> ZS["Zustand"]
Interp --> AC["Acorn"]
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Detailed Component Analysis

### Component Hierarchy Starting from App.tsx
```mermaid
graph TB
App["App.tsx"] --> Header["Header<br/>Logo, Title, EditorControls"]
App --> Panels["Main Panels"]
Panels --> EditorPanel["Editor Panel<br/>CodeEditor"]
Panels --> VisualizerPanel["Visualizer Panel<br/>VisualizerLayout"]
VisualizerPanel --> VizGrid["Grid of Visualizations"]
VizGrid --> LeftCol["Left Column"]
VizGrid --> RightCol["Right Column"]
LeftCol --> CS["CallStack.tsx"]
LeftCol --> EC["ExecutionContext.tsx"]
RightCol --> EL["EventLoop.tsx"]
RightCol --> WA["WebAPIs.tsx"]
VizGrid --> Queues["Queues Row"]
Queues --> MTQ["MicrotaskQueue.tsx"]
Queues --> TQ["TaskQueue.tsx"]
VisualizerPanel --> CO["ConsoleOutput.tsx"]
VisualizerPanel --> SD["StepDescription.tsx"]
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)

### Data Flow: From User Input to UI Rendering
The end-to-end flow:
1. User edits code in Monaco Editor (CodeEditor.tsx) and clicks Run/Reset in EditorControls.tsx.
2. visualizerStore handles actions: parse code via AcornParser.ts, construct Interpreter.ts with AST, execute to produce StepState[] via StepGenerator.ts.
3. Store updates state (steps, currentStep, consoleOutput, error).
4. Visualization components subscribe to store slices and render the current step’s state.

```mermaid
sequenceDiagram
participant U as "User"
participant EC as "EditorControls.tsx"
participant ST as "visualizerStore.ts"
participant AP as "AcornParser.ts"
participant IP as "Interpreter.ts"
participant SG as "StepGenerator.ts"
participant UI as "Visualization Components"
U->>EC : Click "Run" or "Reset"
EC->>ST : runCode() / reset()
ST->>AP : parseCode(code)
AP-->>ST : AST
ST->>IP : new Interpreter(AST, code)
IP->>SG : initialize
IP->>IP : execute() (evaluate nodes, advance event loop)
IP->>SG : addStep(step)
SG-->>IP : steps[]
IP-->>ST : steps[]
ST-->>UI : update state (steps, currentStep, consoleOutput)
UI-->>U : render current step
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)

### Design Patterns
- Observer Pattern (State Management): Zustand store exposes state slices and actions; components subscribe to specific slices for selective re-rendering. Selector hooks (e.g., useCallStack, useExecutionContexts) isolate subscriptions to minimize re-renders.
- Interpreter Pattern (JavaScript Execution): The Interpreter.ts traverses AST nodes and evaluates expressions/statements, simulating JavaScript semantics including function calls, scopes, promises, and timers.
- Factory Pattern (Step Generation): StepGenerator.ts provides a factory-like mechanism to create and append step snapshots with incremental numbering, encapsulating step creation logic.

```mermaid
classDiagram
class ZustandStore {
+state : code, isRunning, steps, currentStep, error, consoleOutput
+actions : runCode(), nextStep(), prevStep(), goToStep(), reset()
}
class Interpreter {
-ast
-stepGenerator
-contexts
-callStack
-webAPIs
-taskQueue
-microtaskQueue
+execute()
-evaluateNode()
-eval*()
}
class StepGenerator {
-steps
+addStep(step)
+getSteps()
+getStepCount()
}
class AcornParser {
+parseCode(code)
+tryParse(code)
}
class VisualizerComponents {
+CallStack
+ExecutionContext
+EventLoop
+WebAPIs
+TaskQueue
+MicrotaskQueue
+ConsoleOutput
+StepDescription
}
ZustandStore --> AcornParser : "parses code"
ZustandStore --> Interpreter : "constructs and runs"
Interpreter --> StepGenerator : "records steps"
VisualizerComponents --> ZustandStore : "subscribe to slices"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)

### System Boundaries and Integration Points
- Monaco Editor Integration: CodeEditor.tsx wraps @monaco-editor/react, manages decorations for active line highlighting, and disables editing during execution.
- Zustand Integration: visualizerStore.ts centralizes state and actions; selector hooks provide fine-grained subscriptions.
- Acorn Integration: AcornParser.ts configures parsing options (e.g., allowAwaitOutsideFunction, allowReturnOutsideFunction) to support modern JavaScript.

```mermaid
graph TB
App["App.tsx"] --> Monaco["@monaco-editor/react"]
App --> Zustand["Zustand Store"]
Zustand --> Acorn["Acorn Parser"]
Zustand --> Interpreter["Interpreter"]
Interpreter --> StepGen["StepGenerator"]
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [package.json](file://package.json#L12-L20)

## Dependency Analysis
External dependencies and their roles:
- react, react-dom: UI framework
- framer-motion: Animation library for visual feedback
- zustand: Lightweight state management
- acorn: ECMAScript parser
- @monaco-editor/react: Code editor integration
- acorn-walk: AST traversal utilities

```mermaid
graph TB
Pkg["package.json"] --> R["react"]
Pkg --> RD["react-dom"]
Pkg --> FM["framer-motion"]
Pkg --> ZS["zustand"]
Pkg --> AC["acorn"]
Pkg --> MR["@monaco-editor/react"]
Pkg --> AW["acorn-walk"]
```

**Diagram sources**
- [package.json](file://package.json#L12-L20)

**Section sources**
- [package.json](file://package.json#L12-L20)

## Performance Considerations
- Step Limits: Interpreter enforces a maximum step count and loop iteration limits to prevent infinite loops and excessive computation.
- Immutable Snapshots: StepState cloning avoids unintended mutations; however, deep cloning of large structures can be costly—consider optimizing serialization or shallow-copying where safe.
- Rendering Efficiency: Selector hooks reduce re-renders by subscribing to minimal state slices; animations should remain lightweight to maintain smoothness.
- Parsing Options: Acorn configuration enables modern features; ensure examples align with configured options to avoid parse errors.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L153)
- [types.ts](file://src/engine/stepper/types.ts#L163-L175)

## Troubleshooting Guide
- Syntax Errors: AcornParser throws descriptive errors for invalid syntax; visualizerStore catches and displays them in the header banner.
- Execution Limits: Exceeding step or loop limits triggers errors; simplify code or adjust logic to stay within limits.
- Editor Read-only During Execution: CodeEditor disables editing while running to prevent inconsistent state; re-enable after reset.
- No Executable Code: If the parsed AST yields no statements, the store sets an error and resets execution state.

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L41)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L75-L76)

## Conclusion
The JS Visualizer employs a clean layered architecture with well-defined boundaries between presentation, state, engine, and visualization modules. The Observer pattern via Zustand ensures efficient UI updates, the Interpreter pattern drives accurate JavaScript execution simulation, and the Factory pattern streamlines step generation. Integrations with Monaco Editor, Zustand, and Acorn enable a robust, interactive learning environment for JavaScript execution mechanics.