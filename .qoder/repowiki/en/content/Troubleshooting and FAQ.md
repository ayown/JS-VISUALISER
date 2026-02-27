# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [index.html](file://index.html)
- [src/main.tsx](file://src/main.tsx)
- [src/App.tsx](file://src/App.tsx)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts)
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
This document provides comprehensive troubleshooting guidance for the JavaScript Execution Visualizer. It covers browser compatibility, performance optimization for large code examples, memory usage considerations, debugging techniques, and solutions for common issues such as slow execution, visualization glitches, editor problems, and interpreter errors. It also outlines diagnostic steps for identifying performance bottlenecks, potential memory leaks, and execution anomalies, and highlights current limitations and known edge cases in JavaScript execution visualization.

## Project Structure
The application is a React-based single-page application built with Vite. The visualizer integrates a Monaco editor for code editing, a Zustand store for state management, and a custom interpreter that simulates JavaScript execution with step-by-step snapshots. Visualization components render execution state, queues, and console output.

```mermaid
graph TB
Browser["Browser"]
HTML["index.html"]
Main["src/main.tsx"]
App["src/App.tsx"]
Store["src/store/visualizerStore.ts"]
Editor["src/components/editor/CodeEditor.tsx"]
Layout["src/components/visualizer/VisualizerLayout.tsx"]
Console["src/components/visualizer/ConsoleOutput.tsx"]
Types["src/engine/stepper/types.ts"]
StepGen["src/engine/stepper/StepGenerator.ts"]
Interp["src/engine/interpreter/Interpreter.ts"]
Browser --> HTML --> Main --> App
App --> Editor
App --> Layout
Layout --> Console
App --> Store
Store --> Interp
Interp --> StepGen
Interp --> Types
```

**Diagram sources**
- [index.html](file://index.html#L1-L16)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)

**Section sources**
- [index.html](file://index.html#L1-L16)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)

## Core Components
- Monaco Code Editor: Provides syntax-highlighted editing with live line highlighting during execution.
- Zustand Store: Manages code, execution state, steps, console output, and playback controls.
- Interpreter: Parses code into an AST and simulates execution with step snapshots.
- Step Generator: Collects and serializes step states for visualization.
- Visualization Panels: Render call stack, execution contexts, event loop, queues, and console output.
- Keyboard Shortcuts: Enable stepping and running via keyboard.

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)

## Architecture Overview
The runtime pipeline captures execution snapshots at each step, enabling step-by-step visualization. The store orchestrates parsing, interpretation, and rendering.

```mermaid
sequenceDiagram
participant User as "User"
participant Editor as "CodeEditor"
participant Store as "visualizerStore"
participant Parser as "AcornParser"
participant Interp as "Interpreter"
participant Steps as "StepGenerator"
participant UI as "VisualizerLayout/Components"
User->>Editor : Edit code
User->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interp : new Interpreter(AST, code)
Interp->>Steps : addStep(initial)
loop For each AST node
Interp->>Interp : evaluateNode()
Interp->>Steps : addStep(snapshot)
end
Interp->>Steps : addStep(final)
Steps-->>Store : steps[]
Store-->>UI : update state (steps, currentStep)
UI-->>User : render visualization
```

**Diagram sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

## Detailed Component Analysis

### Interpreter and Step Generation
- Safety limits: Execution stops after a fixed step count and loop iteration thresholds to prevent hangs.
- Step recording: Each evaluation records a snapshot with call stack, contexts, queues, and console output.
- Promise handling: Tracks promise state and enqueues microtasks accordingly.
- Web API scheduling: Records timers and defers task movement to the task queue when delays expire.

```mermaid
flowchart TD
Start(["Interpreter.execute"]) --> Init["recordStep(initial)"]
Init --> ForEachStmt["for each AST statement"]
ForEachStmt --> EvalNode["evaluateNode(stmt)"]
EvalNode --> Record["recordStep(snapshot)"]
Record --> MoreStmts{"more statements?"}
MoreStmts --> |Yes| ForEachStmt
MoreStmts --> |No| EventLoop["processEventLoop()"]
EventLoop --> Final["recordStep(final)"]
Final --> ReturnSteps["return steps"]
```

**Diagram sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L54-L131)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L245-L291)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)

### Store and Playback Controls
- Parsing and execution are orchestrated in the store’s runCode action.
- Error handling surfaces exceptions to the UI.
- Playback actions navigate currentStep and update console output per step.

```mermaid
sequenceDiagram
participant UI as "UI"
participant Store as "visualizerStore"
participant Interp as "Interpreter"
UI->>Store : runCode()
Store->>Store : parseCode(code)
Store->>Interp : new Interpreter(ast, code)
Interp-->>Store : steps[]
Store-->>UI : set {steps, currentStep=0, isRunning=true}
UI->>Store : nextStep()/prevStep()/goToStep()
Store-->>UI : update currentStep/consoleOutput
```

**Diagram sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L133)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L150)

### Editor and Line Highlighting
- Live line highlighting follows the current execution line.
- Decorations are cleared when not running.
- Editor is read-only during execution to avoid concurrent edits.

```mermaid
flowchart TD
Mount["Editor mount"] --> Watch["watch currentLine/isRunning"]
Watch --> Running{"isRunning && currentLine>0?"}
Running --> |Yes| Decorate["deltaDecorations(add) + revealLineInCenter"]
Running --> |No| Clear["deltaDecorations(clear)"]
```

**Diagram sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)

### Console Output Rendering
- Console output is rendered with animated entries and type-specific styles.
- Output updates per step to reflect the interpreter’s recorded console events.

**Section sources**
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L68-L73)

## Dependency Analysis
External libraries and their roles:
- React and ReactDOM: UI framework and DOM renderer.
- Framer Motion: Animations for cards and transitions.
- Zustand: Minimal global state management.
- Acorn and acorn-walk: Parsing and walking AST nodes.
- @monaco-editor/react: Code editor with syntax highlighting and decorations.
- Tailwind CSS: Utility-first styling.

```mermaid
graph LR
React["react"] --> App["App"]
ReactDOM["react-dom"] --> Root["main.tsx"]
Zustand["zustand"] --> Store["visualizerStore.ts"]
Acorn["acorn"] --> Interp["Interpreter.ts"]
AcornWalk["acorn-walk"] --> Interp
Monaco["@monaco-editor/react"] --> Editor["CodeEditor.tsx"]
Framer["framer-motion"] --> UI["AnimatedCard.tsx"]
Tailwind["tailwindcss"] --> Styles["index.css"]
```

**Diagram sources**
- [package.json](file://package.json#L12-L36)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L32)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L5)
- [src/components/shared/AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

**Section sources**
- [package.json](file://package.json#L12-L36)
- [vite.config.ts](file://vite.config.ts#L1-L8)

## Performance Considerations
- Large code examples:
  - Prefer concise examples to reduce step count and rendering overhead.
  - Avoid deeply nested loops and excessive recursion to stay within iteration limits.
  - Limit heavy synchronous operations; use timeouts and microtasks to spread work.
- Rendering performance:
  - Keep animations minimal; the current UI uses modest framer-motion transitions.
  - Avoid frequent re-renders by relying on selector hooks for focused updates.
- Memory usage:
  - The interpreter stores snapshots for every step; very long executions can accumulate significant memory.
  - Reset the visualization after long runs to clear stored steps.
- Execution limits:
  - The interpreter enforces step and loop iteration caps to prevent hangs.
  - Exceeding these limits throws errors; simplify code or refactor loops.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Browser Compatibility
- The project targets modern browsers compatible with ES modules and React 18.
- Ensure the environment supports:
  - ES2017+ features (arrow functions, const/let, template literals, etc.)
  - DOM APIs used by Monaco Editor and React
- The application is bundled via Vite; development and production builds rely on modern toolchains.

**Section sources**
- [package.json](file://package.json#L12-L36)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [index.html](file://index.html#L1-L16)

### Slow Execution
Symptoms:
- Long-running scripts cause sluggish playback or UI stalls.
- Excessive steps overwhelm the store and rendering.

Solutions:
- Reduce code complexity and step count.
- Break large loops into smaller chunks.
- Disable auto-play and step manually to inspect hotspots.
- Reset the visualization to clear accumulated steps.

Diagnostics:
- Monitor the number of steps generated by the interpreter.
- Inspect loop iteration counts and repeated evaluations.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L54-L131)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L245-L291)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

### Visualization Glitches
Symptoms:
- Lines not highlighted or jumping during playback.
- Decorations persist after stopping execution.

Solutions:
- Ensure the editor is mounted and currentLine is valid.
- Verify decorations are cleared when not running.
- Re-run the code to refresh the visualization.

Diagnostics:
- Confirm editor ref exists and decorations are applied.
- Check isRunning flag and currentLine updates.

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)

### Editor Issues
Symptoms:
- Editor not responding to keystrokes or losing focus.
- Read-only mode prevents editing during playback.

Solutions:
- Avoid editing while running; the editor is intentionally read-only during execution.
- Close unrelated input overlays that might intercept key events.
- Reload the page if the editor becomes unresponsive.

Diagnostics:
- Confirm editor mount and ref initialization.
- Check isRunning state affecting editor options.

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L46-L79)

### Interpreter Errors
Symptoms:
- Error banner appears with a message.
- Execution halts mid-step.

Solutions:
- Review the error message and fix syntax or unsupported constructs.
- Simplify code and retry; avoid deep recursion or infinite loops.
- Use provided examples to validate the environment.

Diagnostics:
- The store catches and displays errors from parsing/execution.
- Inspect the last recorded step for context.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L98)
- [src/App.tsx](file://src/App.tsx#L31-L36)

### Console Output Problems
Symptoms:
- Missing logs or delayed output.
- Incorrect output types.

Solutions:
- Ensure console methods are called in the code.
- Verify the console panel updates per step.

Diagnostics:
- Compare consoleOutput length and types in the store.
- Check serialized output formatting.

**Section sources**
- [src/components/visualizer/ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L68-L73)

### Keyboard Shortcuts Not Working
Symptoms:
- Arrow keys or Enter/Escape do nothing.

Solutions:
- Ensure focus is on the main app and not inside inputs.
- Reopen the page to reattach event listeners.

Diagnostics:
- Confirm event listener registration and target element checks.

**Section sources**
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L7-L43)

### Diagnosing Performance Bottlenecks
- Measure step generation time and step count for large inputs.
- Identify hotspots by stepping through loops and function calls.
- Use the console to observe timing-sensitive operations.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)

### Detecting Memory Leaks
- Long executions accumulate snapshots in the store.
- Reset the visualization to clear steps and console output.

Mitigations:
- Periodically reset after extended sessions.
- Avoid storing unnecessary large objects in execution contexts.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L135-L145)

### Execution Anomalies
- Unexpected order of microtasks vs tasks.
- Promises not resolving as expected.

Guidance:
- Review the event loop phase and queue states.
- Use the provided examples to compare expected behavior.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L58-L67)

### Known Edge Cases and Limitations
- Execution limits: The interpreter stops after a fixed number of steps and loop iterations to prevent infinite loops.
- Unsupported constructs: Some advanced JavaScript features may not be fully simulated; prefer standard constructs for reliable visualization.
- Timer scheduling: setInterval is recognized but not modeled with repeated execution in this implementation.
- Promise handling: Promise static methods are supported, but complex async flows may require simplification for accurate step-by-step visualization.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L54-L131)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L634-L641)

## Conclusion
This guide consolidates practical troubleshooting steps, performance tips, and diagnostic techniques for the JavaScript Execution Visualizer. By understanding the interpreter’s safety limits, the store’s orchestration, and the editor’s behavior, users can efficiently identify and resolve common issues. For best results, keep code examples concise, reset the visualization after long runs, and leverage the provided examples to validate behavior.

## Appendices

### Quick Diagnostic Checklist
- Is the editor read-only during execution?
- Are decorations cleared when not running?
- Does the error banner show a message?
- Are steps being generated and currentStep updating?
- Has the execution hit step or loop iteration limits?

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L37-L44)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L98)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

### Example Code References
- Use the included examples to validate environment behavior and isolate issues.

**Section sources**
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)