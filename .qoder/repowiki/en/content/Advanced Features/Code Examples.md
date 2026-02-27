# Code Examples

<cite>
**Referenced Files in This Document**
- [codeExamples.ts](file://src/utils/codeExamples.ts)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [App.tsx](file://src/App.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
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
10. [Appendices](#appendices)

## Introduction
This document explains the code examples system used by the JavaScript Execution Visualizer. It covers the predefined examples (basic variables, functions, callbacks, promises, promise chains, async/await, event loop, closures, recursion, and mixed async), how they are categorized and structured, and the underlying data model. It also provides practical guidance for adding custom examples, modifying existing ones, organizing examples by difficulty or concept, and writing effective educational JavaScript demonstrations.

## Project Structure
The examples are centralized in a single module and consumed by the editor UI and the visualizer store. The interpreter engine consumes the selected example to produce step-by-step execution traces, which are rendered in the visualizer panels.

```mermaid
graph TB
subgraph "UI"
EC["EditorControls.tsx"]
CE["CodeEditor.tsx"]
VL["VisualizerLayout.tsx"]
end
subgraph "State"
VS["visualizerStore.ts"]
end
subgraph "Examples"
EX["codeExamples.ts"]
end
subgraph "Engine"
INT["Interpreter.ts"]
TYP["types.ts"]
end
EC --> EX
EC --> VS
CE --> VS
VS --> INT
INT --> TYP
VL --> VS
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L200)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L200)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Core Components
- Example catalog: A typed collection of example objects keyed by short identifiers. Each example has a human-readable name and executable code content.
- Example selection UI: A dropdown that lists examples and injects the chosen example’s code into the editor.
- Store-driven execution: The store parses, interprets, and runs the code, producing step sequences.
- Visualizer panels: Rendered during execution to show call stack, execution contexts, event loop phase, queues, and console output.

Key data model:
- Example shape: name and code.
- Example key type: union of keys from the example catalog.
- Step state: captures call stack, execution contexts, queues, event loop phase, console output, and current line for each step.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L75-L121)

## Architecture Overview
The example selection flow integrates the UI, store, and engine to visualize execution.

```mermaid
sequenceDiagram
participant U as "User"
participant EC as "EditorControls.tsx"
participant VS as "visualizerStore.ts"
participant CE as "CodeEditor.tsx"
participant INT as "Interpreter.ts"
U->>EC : Click "Examples" and select an example
EC->>VS : setCode(example.code)
EC->>VS : reset()
U->>EC : Click "Run"
EC->>VS : runCode()
VS->>INT : new Interpreter(ast, code)
INT-->>VS : steps[]
VS-->>CE : update editor and console
VS-->>U : render VisualizerLayout panels
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L31-L35)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

## Detailed Component Analysis

### Example Catalog and Categorization
- Organization: Flat object keyed by short, descriptive identifiers (for example, basic, functions, callback, promises, promiseChain, asyncAwait, eventLoop, closure, recursion, mixedAsync).
- Structure: Each entry contains a name and code property. The type ExampleKey restricts selections to known keys.
- Categories represented:
  - Basic constructs: variables and simple statements.
  - Functions: declaration, invocation, and return flow.
  - Asynchrony: callbacks via setTimeout, Promise creation and resolution, promise chaining, async/await, and mixed async scenarios.
  - Concurrency model: event loop ordering between microtasks and macrotasks.
  - Advanced concepts: closures and recursion.

How to add a new example:
- Extend the catalog with a new key and provide name and code.
- Optionally add a new category by introducing a new key and ensuring the UI reflects it.

How to modify an example:
- Edit the name or code field for the desired key.
- Keep console output expectations aligned with the example’s intent.

How to organize by difficulty or concept:
- Add new keys reflecting categories (for example, beginner, intermediate, advanced).
- The UI reads the entire catalog; grouping is implicit in the keys and names.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L2-L151)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L56-L65)

### Example Selection UI
- Dropdown lists all examples from the catalog.
- On selection, the store updates the editor content and resets execution state.
- The dropdown is controlled by a visibility flag and animates open/close.

```mermaid
flowchart TD
Start(["Open Examples Dropdown"]) --> List["List all examples from catalog"]
List --> Select{"User selects an example"}
Select --> |Yes| Inject["Set editor code from selected example"]
Inject --> Reset["Reset execution state"]
Reset --> Close["Close dropdown"]
Select --> |No| Close
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L31-L35)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L49-L67)

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

### Execution Pipeline and Step Model
- Parsing and interpretation: The store parses the code and creates an interpreter to execute it, generating a sequence of steps.
- Step state: Captures call stack frames, execution contexts, queues, event loop phase, console output, and current line.
- Event loop simulation: The interpreter advances microtasks and macrotasks, updating queues and phase indicators.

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
class Interpreter {
+execute() StepState[]
-processEventLoop() void
}
Interpreter --> StepState : "produces"
```

**Diagram sources**
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1142)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [types.ts](file://src/engine/stepper/types.ts#L75-L121)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

### Visualizer Panels During Execution
- VisualizerLayout renders panels only when execution is active.
- Panels include call stack, execution contexts, event loop phase, Web APIs, queues, and console output.
- Event loop panel shows the current phase and animates progress.
- Microtask and task queue panels visualize pending callbacks and their types.

```mermaid
graph TB
VS["visualizerStore.ts"] --> VL["VisualizerLayout.tsx"]
VL --> EL["EventLoop.tsx"]
VL --> MQ["MicrotaskQueue.tsx"]
VL --> TQ["TaskQueue.tsx"]
VS --> CE["CodeEditor.tsx"]
```

**Diagram sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L27)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)

### Predefined Examples Overview
- Basic Variables: Demonstrates variable declarations and console output.
- Function Calls: Declares and invokes functions, showing call stack behavior.
- Callbacks & setTimeout: Introduces asynchronous callbacks and timing.
- Promises: Creates a promise, resolves it, and handles .then.
- Promise Chain: Chained .then handlers and synchronous remainder.
- Async/Await: Uses async function and await expression.
- Event Loop Demo: Illustrates microtask vs macrotask ordering.
- Closures: Inner function accessing outer scope variable.
- Recursion: Factorial function to demonstrate recursive calls.
- Mixed Async: Combines setTimeout and Promise chains with nested timers.

These examples are designed to progressively introduce concepts and are immediately runnable from the Examples dropdown.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L3-L150)

## Dependency Analysis
- EditorControls depends on the example catalog and the store to set code and reset.
- The store depends on the parser and interpreter to produce steps.
- The interpreter depends on the step types to capture state snapshots.
- Visualizer components depend on the store selectors to render live state.

```mermaid
graph LR
EX["codeExamples.ts"] --> EC["EditorControls.tsx"]
EC --> VS["visualizerStore.ts"]
VS --> INT["Interpreter.ts"]
INT --> TYP["types.ts"]
VS --> VL["VisualizerLayout.tsx"]
VL --> EL["EventLoop.tsx"]
VL --> MQ["MicrotaskQueue.tsx"]
VL --> TQ["TaskQueue.tsx"]
VS --> CE["CodeEditor.tsx"]
```

**Diagram sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L200)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L200)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Performance Considerations
- Step limits: The interpreter enforces a maximum step count to prevent infinite loops.
- Rendering cost: Large examples or deep recursion increase step counts and rendering overhead.
- Recommendations:
  - Keep examples concise and focused on a single concept.
  - Prefer small, incremental steps to maintain smooth playback.
  - Avoid extremely deep recursion in examples intended for beginners.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

## Troubleshooting Guide
Common issues and resolutions:
- No executable code found: The interpreter returns an empty step list; ensure the example contains runnable statements.
- Unknown errors: Catch-all error handling displays a message; check for syntax errors or unsupported features.
- Editor read-only during execution: The editor disables editing while running to keep state consistent.
- Event loop confusion: Use the EventLoop panel to confirm current phase and queue states.

Where to look:
- Error propagation and messages in the store’s runCode handler.
- Editor read-only behavior and line highlighting logic.
- Event loop phase updates and queue processing in the interpreter.

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L98)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L135-L145)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L75-L77)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1142)

## Conclusion
The code examples system is a compact, extensible mechanism that pairs a curated catalog of JavaScript snippets with a robust interpreter and visualization pipeline. By structuring examples as named code blocks and leveraging the store-driven execution model, educators and learners can quickly explore core JavaScript concepts, from fundamentals to advanced concurrency topics.

## Appendices

### How to Add a Custom Example
- Define a new key-value pair in the example catalog with a descriptive name and code.
- The UI automatically discovers the new example from the catalog.
- Use the store to run the example and verify the visualizer panels render correctly.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L2-L151)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L56-L65)

### How to Modify an Existing Example
- Update the name or code for the target key.
- Verify that console output expectations align with the example’s purpose.
- Re-run the example to confirm behavior.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L2-L151)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)

### Organizing Examples by Difficulty or Concept
- Introduce new keys representing categories (for example, beginner, intermediate, advanced).
- Keep names clear and consistent so users can quickly identify suitable examples.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L2-L151)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L56-L65)

### Best Practices for Educational Examples
- Clarity: Use simple, readable code and minimal comments.
- Focus: Limit each example to one primary concept.
- Predictability: Provide clear console output expectations.
- Pedagogy: Start with synchronous basics, then introduce asynchrony and advanced topics incrementally.
- Accessibility: Keep examples short and avoid unnecessary complexity.

[No sources needed since this section provides general guidance]