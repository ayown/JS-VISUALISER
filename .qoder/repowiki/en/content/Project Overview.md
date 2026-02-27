# Project Overview

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [src/main.tsx](file://src/main.tsx)
- [src/App.tsx](file://src/App.tsx)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [src/components/editor/EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [src/components/visualizer/CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [src/components/visualizer/ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [src/components/visualizer/EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [src/components/visualizer/MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [src/components/visualizer/TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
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
JS Visualizer is an interactive JavaScript execution visualizer designed to help developers and learners understand how JavaScript code runs in real time. It provides a step-by-step breakdown of execution, including the call stack, execution contexts, event loop phases, task and microtask queues, and Web APIs. By visualizing asynchronous mechanisms like setTimeout and Promise resolution, it bridges the gap between written code and runtime behavior, making it easier to reason about JavaScript’s single-threaded, event-driven model.

Target audience:
- Developers learning JavaScript fundamentals
- Educators teaching asynchronous programming concepts
- Debuggers who want to trace execution and understand timing-sensitive behavior

Educational value:
- Real-time visualization of the call stack and execution contexts
- Insight into the event loop, microtasks vs. macrotasks, and Web API scheduling
- Clear demonstration of Promise lifecycle and chaining
- Interactive stepping through code to observe variable scoping and updates

Live demo and screenshots:
- Live demo URL: https://js-visualizer-demo.vercel.app/
- Screenshot 1: Visualizer panels showing Call Stack, Variables, Event Loop, Task Queue, Microtask Queue, and Console Output
- Screenshot 2: Event Loop animated visualization indicating current phase (e.g., Executing Code, Checking Microtasks)
- Screenshot 3: Console output panel reflecting console.log statements during execution

## Project Structure
The project is a React application with TypeScript, using Vite for development and Tailwind CSS for styling. The core execution engine is separated from the UI, enabling clean visualization of runtime state.

High-level structure:
- Frontend (React + TypeScript)
  - App shell and layout
  - Code editor (Monaco Editor)
  - Visualizer panels (Call Stack, Variables, Event Loop, Task/Microtask Queues, Console)
  - Keyboard shortcuts and controls
- Engine (TypeScript)
  - Parser (Acorn)
  - Interpreter (custom engine)
  - Stepper (step generation and state snapshots)
  - Stores (Zustand) for state and UI bindings

```mermaid
graph TB
subgraph "Frontend"
A_App["App.tsx"]
A_Layout["VisualizerLayout.tsx"]
A_Editor["CodeEditor.tsx"]
A_Controls["EditorControls.tsx"]
A_KB["useKeyboardShortcuts.ts"]
A_Store["visualizerStore.ts"]
end
subgraph "Engine"
E_Parser["AcornParser.ts"]
E_Interpreter["Interpreter.ts"]
E_Types["stepper/types.ts"]
end
subgraph "UI Panels"
P_CallStack["CallStack.tsx"]
P_Context["ExecutionContext.tsx"]
P_EventLoop["EventLoop.tsx"]
P_TaskQ["TaskQueue.tsx"]
P_MicroQ["MicrotaskQueue.tsx"]
end
A_App --> A_Editor
A_App --> A_Layout
A_Layout --> P_CallStack
A_Layout --> P_Context
A_Layout --> P_EventLoop
A_Layout --> P_TaskQ
A_Layout --> P_MicroQ
A_App --> A_Controls
A_App --> A_KB
A_Store --> E_Parser
A_Store --> E_Interpreter
E_Interpreter --> E_Types
```

**Diagram sources**
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/editor/EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/components/visualizer/CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [src/components/visualizer/ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [src/components/visualizer/EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [src/components/visualizer/TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [src/components/visualizer/MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)

**Section sources**
- [package.json](file://package.json#L1-L37)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)

## Core Components
- App shell and layout
  - Provides header, error banner, and main split-pane layout for editor and visualizer.
  - Integrates keyboard shortcuts and editor controls.
- Zustand store
  - Central state for code, execution steps, current step, console output, and playback controls.
  - Orchestrates parsing, interpretation, and step navigation.
- Monaco Editor integration
  - Editable JavaScript code with line highlighting synchronized to current execution step.
- Visualizer panels
  - Call Stack: shows active frames and arguments.
  - Variables: displays active execution context variables with scoping hierarchy.
  - Event Loop: animated visualization of current phase.
  - Task Queue and Microtask Queue: lists pending macrotasks and microtasks.
  - Console Output: mirrors console.log/error/warn/info outputs during execution.
- Keyboard shortcuts
  - Arrow keys for step navigation, Enter/Ctrl+Enter to run/reset, Escape to reset.

Key features summary:
- Real-time visualization of call stack and execution contexts
- Event loop phases and queue states
- Promise resolution and chaining
- Interactive stepping and example code library

**Section sources**
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/editor/EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [src/components/visualizer/ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [src/components/visualizer/EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [src/components/visualizer/TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [src/components/visualizer/MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)

## Architecture Overview
The system follows a clear separation of concerns:
- UI layer (React) renders visualizations and binds to store actions
- Store orchestrates parsing and execution via the interpreter
- Engine parses code into an AST, then simulates execution with step snapshots
- Panels subscribe to store-derived selectors for efficient rendering

```mermaid
sequenceDiagram
participant User as "User"
participant UI as "EditorControls.tsx"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Interp as "Interpreter.ts"
participant Types as "stepper/types.ts"
User->>UI : Click "Run"
UI->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interp : new Interpreter(AST, code)
Interp->>Types : StepState snapshots
Interp-->>Store : steps[]
Store-->>UI : isRunning=true, steps, currentStep=0
UI-->>User : Visualizer panels update
```

**Diagram sources**
- [src/components/editor/EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Detailed Component Analysis

### Engine: Parser and Interpreter
- Parser
  - Uses Acorn to produce an AST with location metadata for precise step labeling.
  - Throws structured errors for syntax issues.
- Interpreter
  - Maintains call stack, execution contexts, Web APIs, task/microtask queues, and event loop phase.
  - Records step snapshots capturing call stack, contexts, queues, console output, and current line.
  - Handles built-ins (console, setTimeout, Promise static methods) and tracks promise state transitions.
  - Implements event loop processing to drain microtasks and schedule macrotasks.

```mermaid
classDiagram
class AcornParser {
+parseCode(code) Program
+tryParse(code) ParseResult|ParseError
}
class Interpreter {
-ast Program
-stepGenerator StepGenerator
-callStack CallFrame[]
-contexts ExecutionContext[]
-activeContextId string
-webAPIs WebAPIOperation[]
-taskQueue Task[]
-microtaskQueue Microtask[]
-eventLoopPhase EventLoopPhase
-promises Map
-consoleOutput ConsoleOutput[]
+execute() StepState[]
-evaluateNode(node) any
-evalCallExpression(node) any
-handleConsoleMethod(method,args,line) void
-handleSetTimeout(args,line) string
-handlePromiseStaticMethod(method,args,line) any
-handlePromiseInstanceMethod(promiseObj,method,args,line) any
-processEventLoop() void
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
+eventLoopPhase EventLoopPhase
+consoleOutput ConsoleOutput[]
+highlightedElements HighlightedElement[]
}
AcornParser --> Interpreter : "produces AST"
Interpreter --> StepState : "records snapshots"
```

**Diagram sources**
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L75-L90)

**Section sources**
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)

### Store and UI Integration
- Store
  - Holds code, execution state, steps, current step, error, and console output.
  - Exposes actions: runCode, nextStep, prevStep, goToStep, reset, and speed controls.
  - Provides selector hooks for call stack, execution contexts, Web APIs, queues, event loop phase, current line, and highlighted elements.
- UI
  - VisualizerLayout organizes panels and shows a welcome screen when idle.
  - Panels subscribe to store-derived selectors to render minimal subsets of state.
  - Editor highlights the current line and disables editing during execution.
  - Controls enable example loading, step navigation, and run/reset.

```mermaid
flowchart TD
Start(["User triggers run"]) --> Parse["Parse code to AST"]
Parse --> CreateInterp["Create Interpreter with AST"]
CreateInterp --> Execute["Execute program and process event loop"]
Execute --> Steps["Generate StepState snapshots"]
Steps --> StoreUpdate["Store updates steps and currentStep"]
StoreUpdate --> UIUpdate["Panels re-render with new state"]
UIUpdate --> End(["Interactive visualization"])
```

**Diagram sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/editor/EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

### Visualizer Panels
- Call Stack
  - Displays function frames with arguments and return values; highlights the active frame.
- Variables (Execution Context)
  - Shows variables from active context up the scope chain, with kind indicators (var, let, const, param).
- Event Loop
  - Animated ring visualization indicating the current phase (idle, executing, checking microtasks, running microtask, checking tasks, running task, checking Web APIs).
- Task Queue and Microtask Queue
  - Lists pending macrotasks and microtasks with labels and types; indicates priority and timing.
- Console Output
  - Mirrors console.log/error/warn/info outputs produced during execution.

```mermaid
graph LR
CS["CallStack.tsx"] --> VS["visualizerStore.ts selectors"]
EX["ExecutionContext.tsx"] --> VS
EL["EventLoop.tsx"] --> VS
TQ["TaskQueue.tsx"] --> VS
MQ["MicrotaskQueue.tsx"] --> VS
CE["CodeEditor.tsx"] --> VS
```

**Diagram sources**
- [src/components/visualizer/CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [src/components/visualizer/ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [src/components/visualizer/EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [src/components/visualizer/TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [src/components/visualizer/MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

**Section sources**
- [src/components/visualizer/CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [src/components/visualizer/ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [src/components/visualizer/EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [src/components/visualizer/TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [src/components/visualizer/MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)

## Dependency Analysis
- Frontend dependencies
  - React and ReactDOM for UI
  - Framer Motion for animations
  - Zustand for state management
  - Acorn and Acorn-Walk for parsing
  - Monaco Editor for code editing
- Dev dependencies
  - Vite, TypeScript, Tailwind CSS, ESLint, PostCSS

```mermaid
graph TB
Pkg["package.json"]
React["react, react-dom"]
Zustand["zustand"]
Acorn["acorn, acorn-walk"]
Monaco["@monaco-editor/react"]
Motion["framer-motion"]
Pkg --> React
Pkg --> Zustand
Pkg --> Acorn
Pkg --> Monaco
Pkg --> Motion
```

**Diagram sources**
- [package.json](file://package.json#L12-L36)

**Section sources**
- [package.json](file://package.json#L1-L37)

## Performance Considerations
- Step limits
  - The interpreter enforces a maximum step count to prevent infinite loops and long-running executions.
- Rendering efficiency
  - Panels subscribe to derived selectors to minimize re-renders.
  - Animations use lightweight transitions and staggered updates.
- Parsing and evaluation
  - AST parsing occurs once per run; subsequent steps reuse the interpreter state.
- Editor responsiveness
  - Line highlighting is updated efficiently via delta decorations.

Recommendations:
- Keep example scripts concise for quick feedback
- Prefer simpler examples when exploring complex async flows
- Use the step navigation to inspect intermediate states

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

## Troubleshooting Guide
Common issues and resolutions:
- Syntax errors
  - The parser throws descriptive errors for invalid syntax; fix the code and retry.
- No executable code found
  - Ensure the script contains statements; the interpreter requires at least one executable node.
- Infinite loops or excessive execution
  - The interpreter enforces a step limit; refactor loops or reduce complexity.
- Editor not updating
  - The editor is disabled during execution; press Reset to resume editing.
- Keyboard shortcuts not working
  - Shortcuts are ignored when typing in inputs; press outside inputs or use control buttons.

Where to look:
- Parser error handling and thrown messages
- Store error state and reset logic
- Keyboard shortcut hook conditions

**Section sources**
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L25-L30)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L74-L97)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L7-L43)

## Conclusion
JS Visualizer provides a practical, interactive way to learn and debug JavaScript execution. By visualizing the call stack, execution contexts, event loop, and asynchronous queues, it makes abstract concepts tangible. Its modular architecture separates UI from the execution engine, enabling easy extension and maintenance. Whether you are a learner, educator, or developer, this tool helps build intuition for JavaScript’s runtime behavior.

## Appendices
- Example code library
  - Includes examples for variables, functions, callbacks, promises, promise chains, async/await, event loop, closures, recursion, and mixed async patterns.
- Live demo
  - Available at https://js-visualizer-demo.vercel.app/

**Section sources**
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)