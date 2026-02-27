# User Interface Components

<cite>
**Referenced Files in This Document**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [types.ts](file://src/engine/stepper/types.ts)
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
This document describes the interactive visualizer UI components that render the execution of JavaScript code in real time. It covers the Monaco Editor integration for code editing, the visualizer layout architecture, and the specialized visualization components that represent the call stack, execution contexts, event loop, Web APIs, task queues, console output, and step descriptions. It also documents component props, event handlers, styling approaches, animations using Framer Motion, responsive design patterns, accessibility features, and user interaction workflows.

## Project Structure
The visualizer is composed of:
- Editor components: Monaco-based code editor and editor controls
- Shared UI primitives: animated cards and list items
- Visualizer layout: orchestrates the grid of visualization panels
- Individual visualization components: CallStack, ExecutionContext, EventLoop, WebAPIs, TaskQueue, MicrotaskQueue, ConsoleOutput, StepDescription
- Store: global state for code, execution steps, and runtime state
- Types: shape of step state and runtime entities
- Examples: curated JavaScript snippets for quick experimentation

```mermaid
graph TB
subgraph "Editor"
CE["CodeEditor.tsx"]
EC["EditorControls.tsx"]
end
subgraph "Shared"
AC["AnimatedCard.tsx"]
end
subgraph "Visualizer Layout"
VL["VisualizerLayout.tsx"]
end
subgraph "Visualization Panels"
CS["CallStack.tsx"]
EX["ExecutionContext.tsx"]
EL["EventLoop.tsx"]
WA["WebAPIs.tsx"]
TQ["TaskQueue.tsx"]
MQ["MicrotaskQueue.tsx"]
CO["ConsoleOutput.tsx"]
SD["StepDescription.tsx"]
end
subgraph "State"
VS["visualizerStore.ts"]
end
subgraph "Engine Types"
TY["types.ts"]
end
CE --> VS
EC --> VS
VL --> CS
VL --> EX
VL --> EL
VL --> WA
VL --> TQ
VL --> MQ
VL --> CO
VL --> SD
CS --> AC
EX --> AC
EL --> AC
WA --> AC
TQ --> AC
MQ --> AC
CO --> AC
SD --> VS
VS --> TY
```

**Diagram sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Core Components
- VisualizerLayout: Renders the welcome screen when idle and the full visualization grid when running. Uses Framer Motion for entrance animations and Tailwind classes for responsive grid layout.
- CodeEditor: Monaco Editor wrapper with live line highlighting synchronized to the current execution step and read-only during execution.
- EditorControls: Run/Reset, step navigation, step counter, and examples dropdown with animated menus and buttons.
- AnimatedCard: Reusable card container with optional header icon, accent color, and empty state messaging; includes an animated list item variant.
- StepDescription: Top panel summarizing the current step with progress bar and line number.
- CallStack: Stack frames with active frame emphasis and badges for async/suspended.
- ExecutionContext: Variables in the active scope, including inherited variables from parent contexts, with kind-based labeling.
- EventLoop: Circular visualization of the event loop phase with animated arc and center indicator.
- WebAPIs: Pending browser API operations with progress bars and labels.
- TaskQueue: Macrotask queue with first-task hint and per-item metadata.
- MicrotaskQueue: Microtasks prioritized over macrotasks with type-based badges.
- ConsoleOutput: Formatted console logs with severity-based styling and animated entries.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L79)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L142)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L13-L83)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L56)

## Architecture Overview
The visualizer follows a unidirectional data flow:
- The store holds the current code, execution steps, current step index, console output, and playback controls.
- The Monaco Editor updates the code in the store and highlights the current line.
- EditorControls trigger actions in the store to run, step forward/backward, and reset.
- VisualizerLayout renders the appropriate UI depending on execution state.
- Individual visualization components subscribe to selectors derived from the current step state.

```mermaid
sequenceDiagram
participant U as "User"
participant EC as "EditorControls.tsx"
participant VS as "visualizerStore.ts"
participant CE as "CodeEditor.tsx"
participant VL as "VisualizerLayout.tsx"
participant V as "Visualization Panels"
U->>CE : Edit code
CE->>VS : setCode(code)
U->>EC : Click Run
EC->>VS : runCode()
VS-->>EC : steps[], currentStep=0, isRunning=true
VS-->>VL : isRunning=true
VL->>V : Render visualization grid
U->>EC : Navigate steps
EC->>VS : nextStep()/prevStep()
VS-->>VL : Updated step state
VL->>V : Re-render with new data
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L29)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L50-L56)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)

## Detailed Component Analysis

### VisualizerLayout
- Purpose: Orchestrates the entire visualization UI. Shows a welcome screen when not running and a responsive grid when running.
- Props: None.
- Behavior:
  - On idle: centered welcome card with animated entrance and feature previews.
  - On running: renders StepDescription, CallStack + ExecutionContext, EventLoop + WebAPIs, MicrotaskQueue + TaskQueue, and ConsoleOutput.
- Responsive design: Uses a two-column grid for the main panels and a two-column grid for queues, with spacing controlled via Tailwind utilities.
- Animations: Framer Motion entrance for the idle screen.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)

### CodeEditor (Monaco Editor Integration)
- Purpose: Provides a code editing experience powered by Monaco with live line highlighting and read-only behavior during execution.
- Props: None.
- Key behaviors:
  - Mounts the editor and stores a ref.
  - Applies a single-line decoration to the current line when running and centers it vertically.
  - Clears decorations when not running.
  - Disables editing while the code is executing.
- Options: Configured for dark theme, monospace fonts, line numbers, word wrapping, minimal scrollbar, and automatic layout.
- Accessibility: Inherits Monaco’s keyboard navigation and screen reader support; read-only mode prevents accidental edits during playback.

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L79)

### EditorControls
- Purpose: Controls execution lifecycle and navigation.
- Props: None.
- Key behaviors:
  - Run/Reset toggles execution state and resets the store.
  - Step navigation is enabled only when running and within bounds.
  - Step counter displays current step and total steps.
  - Examples dropdown loads pre-defined code samples from utilities and resets the store.
- Animations: Dropdown menu and buttons use Framer Motion for hover/tap scaling and smooth transitions.

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L6-L142)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

### AnimatedCard
- Purpose: Reusable card container for visualization panels with optional header icon and accent color.
- Props:
  - title: Card title text
  - children: Card content
  - icon: Optional SVG icon
  - accentColor: One of indigo, cyan, purple, amber, green, rose
  - isEmpty: Flag to show empty state
  - emptyMessage: Message to display when empty
  - Additional motion props passed to the motion div
- Behavior:
  - Renders a bordered card with glow effect based on accent color.
  - Empty state shows a centered message.
  - Animated list item variant supports default/highlight/executing states with delays and pulse animation.

**Section sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L13-L83)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L86-L113)

### StepDescription
- Purpose: Displays the current step description, step number, and progress.
- Props: None.
- Behavior:
  - Shows step index and total steps.
  - Displays current line number when available.
  - Renders a progress bar indicating completion percentage.
  - Uses Framer Motion to animate on step change.

**Section sources**
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L4-L49)

### CallStack
- Purpose: Visualizes the JavaScript call stack with active frame emphasis.
- Props: None.
- Data source: Selected via store hook returning current call stack frames.
- Behavior:
  - Reverses frames so the top of the stack appears first.
  - Highlights the active (top) frame with a colored indicator and stronger styling.
  - Shows function name, arguments, and return value when present.
  - Uses AnimatePresence with spring animations for smooth additions/removals.

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L5-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L159-L162)

### ExecutionContext
- Purpose: Displays variables in the active execution context and inherited scopes.
- Props: None.
- Data source: Selected via store hook returning contexts and active context ID.
- Behavior:
  - Traverses up the parent chain to collect variables from all ancestor contexts.
  - Excludes built-in names like console and undefined.
  - Labels variables by kind (var, let, const, param) with distinct styles.
  - Serializes values for display using a dedicated serializer.

**Section sources**
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L6-L95)
- [types.ts](file://src/engine/stepper/types.ts#L128-L161)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L164-L170)

### EventLoop
- Purpose: Visualizes the event loop phase with an animated circular indicator.
- Props: None.
- Data source: Selected via store hook returning the current phase.
- Behavior:
  - Maps phase to label, color, and background class.
  - Renders a circular SVG with an animated arc and a pulsing center dot.
  - Includes a legend for Call Stack, Microtasks, Tasks, and Web APIs.
  - Animates continuously when not idle.

**Section sources**
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L4-L145)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L187-L189)

### WebAPIs
- Purpose: Shows pending browser API operations with progress.
- Props: None.
- Data source: Selected via store hook returning Web API operations.
- Behavior:
  - Computes progress percentage based on elapsed vs delay.
  - Renders each operation with type, elapsed/delay, and callback label.
  - Uses a progress bar with animated width transition.

**Section sources**
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L5-L64)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L172-L175)

### TaskQueue
- Purpose: Displays macrotasks awaiting execution.
- Props: None.
- Data source: Selected via store hook returning task queue items.
- Behavior:
  - Highlights the first task with a distinct style.
  - Shows label and source for each task.
  - Includes a note that macrotasks run after microtasks.

**Section sources**
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L5-L63)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L177-L179)

### MicrotaskQueue
- Purpose: Displays microtasks with type differentiation.
- Props: None.
- Data source: Selected via store hook returning microtask queue items.
- Behavior:
  - Highlights the first microtask.
  - Labels each microtask by type (then, catch, finally, await) with color-coded badges.
  - Includes a note that microtasks have higher priority than macrotasks.

**Section sources**
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L5-L67)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L182-L184)

### ConsoleOutput
- Purpose: Displays console output with severity styling.
- Props: None.
- Data source: Selected via store hook returning console output array.
- Behavior:
  - Maps output entries to styled lines with severity-specific colors.
  - Serializes arguments for display, preserving strings and formatting objects.
  - Animates new entries with staggered delays.

**Section sources**
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L5-L56)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L17-L19)

## Dependency Analysis
- Store-driven rendering: All visualization components depend on the store for data and actions. They subscribe to selectors for the current step state.
- Animation library: Framer Motion is used extensively for entrances, exits, transitions, and continuous animations.
- Styling: Tailwind classes define responsive grids, colors, borders, shadows, and dark-mode-friendly themes.
- Engine types: The store’s state and selectors are typed by the engine’s StepState and related interfaces.

```mermaid
graph LR
VS["visualizerStore.ts"] --> TY["types.ts"]
VS --> CS["CallStack.tsx"]
VS --> EX["ExecutionContext.tsx"]
VS --> EL["EventLoop.tsx"]
VS --> WA["WebAPIs.tsx"]
VS --> TQ["TaskQueue.tsx"]
VS --> MQ["MicrotaskQueue.tsx"]
VS --> CO["ConsoleOutput.tsx"]
VS --> SD["StepDescription.tsx"]
CE["CodeEditor.tsx"] --> VS
EC["EditorControls.tsx"] --> VS
AC["AnimatedCard.tsx"] --> CS
AC --> EX
AC --> EL
AC --> WA
AC --> TQ
AC --> MQ
AC --> CO
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Performance Considerations
- Rendering lists efficiently:
  - Use AnimatePresence with popLayout to minimize layout shifts when adding/removing items.
  - Apply staggered delays per item to avoid animation thrashing.
- Animation costs:
  - Prefer layoutId for precise layout animations (e.g., active indicator in CallStack).
  - Limit continuous animations to essential elements (e.g., EventLoop arc and center dot).
- Store subscriptions:
  - Use selector hooks to avoid unnecessary re-renders when unrelated parts of the state change.
- Editor performance:
  - Disable read-only mode when not running to prevent unnecessary decorations updates.
  - Keep decorations minimal and clear them when not running.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Editor does not update current line:
  - Ensure the store’s current line is changing and isRunning is true.
  - Verify decorations are applied and the editor ref is set.
- Animations not playing:
  - Confirm that the relevant store state (e.g., current step, phase) is changing to trigger re-renders.
  - Check that motion variants are keyed appropriately (e.g., key on step index).
- Console output missing:
  - Confirm that consoleOutput is being populated in the store and that the component subscribes to the correct selector.
- Run button stuck:
  - Check that runCode completes successfully and sets isRunning and steps.
  - Ensure errors are cleared on successful runs.

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L13-L44)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L98)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L33-L52)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L24-L76)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L113-L121)

## Conclusion
The visualizer UI combines Monaco Editor for code editing with a responsive, animated layout of specialized panels that reflect the JavaScript runtime model. Framer Motion enhances comprehension through meaningful transitions and continuous indicators, while the store ensures a predictable, testable data flow. The design emphasizes clarity, responsiveness, and accessibility, enabling users to understand complex asynchronous behavior step by step.