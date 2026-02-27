# Visualization Components

<cite>
**Referenced Files in This Document**
- [App.tsx](file://src/App.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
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
- [tailwind.config.js](file://tailwind.config.js)
- [index.css](file://src/index.css)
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
This document explains the visualization components that render JavaScript execution state. It focuses on the VisualizerLayout as the main container orchestrating panels for call stack, execution context, event loop, Web APIs, task queues, console output, and step descriptions. It documents each component’s purpose, props, state integration via a centralized store, animations with Framer Motion, responsive layout with Tailwind CSS, and styling conventions.

## Project Structure
The visualizer is organized around a central layout component that composes specialized panels. Panels share a common AnimatedCard wrapper for consistent styling and animation behavior. State is managed centrally and exposed via selector hooks. The editor and visualizer panels are arranged side-by-side in the main app shell.

```mermaid
graph TB
App["App.tsx<br/>Main layout and header"] --> VL["VisualizerLayout.tsx<br/>Container grid"]
VL --> SD["StepDescription.tsx<br/>Step metadata and progress"]
VL --> CS["CallStack.tsx<br/>Function call frames"]
VL --> EC["ExecutionContext.tsx<br/>Variable scopes"]
VL --> EL["EventLoop.tsx<br/>Event loop phases"]
VL --> WA["WebAPIs.tsx<br/>Pending browser ops"]
VL --> MQ["MicrotaskQueue.tsx<br/>Microtasks"]
VL --> TQ["TaskQueue.tsx<br/>Macrotasks"]
VL --> CO["ConsoleOutput.tsx<br/>Live logs"]
subgraph "Shared"
AC["AnimatedCard.tsx<br/>Card wrapper with animations"]
end
CS --> AC
EC --> AC
WA --> AC
MQ --> AC
TQ --> AC
CO --> AC
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Core Components
- VisualizerLayout: Orchestrates all panels, conditionally renders a welcome screen when not running, and lays out panels in responsive grids.
- AnimatedCard: Shared card component with animated entrance, optional empty state, and accent color theming.
- CallStack: Displays active call frames with arguments, return values, and async/suspended indicators.
- ExecutionContext: Renders variables across active and parent scopes with kind badges and serialized values.
- EventLoop: Visualizes event loop phases with an animated circular indicator and phase label.
- WebAPIs: Shows pending browser API operations with progress bars and timing.
- TaskQueue: Lists macrotask items with source and labels.
- MicrotaskQueue: Lists microtasks with categorized types and highlighting.
- ConsoleOutput: Live console log entries grouped by type with styled badges.
- StepDescription: Describes the current step, step count, line number, and progress bar.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)

## Architecture Overview
The visualizer relies on a centralized Zustand store to manage execution state and expose selectors for each panel. Each panel subscribes to the minimal slice of state it needs, enabling efficient updates during stepping.

```mermaid
sequenceDiagram
participant User as "User"
participant App as "App.tsx"
participant VL as "VisualizerLayout.tsx"
participant Store as "visualizerStore.ts"
participant Panel as "Panel Components"
User->>App : "Click Run"
App->>Store : "runCode()"
Store->>Store : "parse + interpret -> build steps"
Store-->>VL : "isRunning=true, steps[], currentStep=0"
VL->>Panel : "Render panels with selector hooks"
Panel->>Store : "useXxx selectors subscribe to stepState"
User->>VL : "Next/Prev/GoTo"
VL->>Store : "nextStep()/prevStep()/goToStep()"
Store-->>Panel : "Updated stepState"
Panel-->>User : "Re-render with new visuals"
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Detailed Component Analysis

### VisualizerLayout
- Purpose: Main container that either shows a welcome screen when not running or renders the full visualization grid.
- Layout:
  - Top: StepDescription
  - Left column: CallStack, ExecutionContext
  - Right column: EventLoop, WebAPIs
  - Bottom row: MicrotaskQueue, TaskQueue
  - Bottom: ConsoleOutput
- Animations: Uses Framer Motion for entrance effects in the welcome screen and spacing transitions.
- Responsive design: Uses Tailwind grid classes to arrange panels in two columns on the main rows and one column for queues.

Props and behavior:
- Subscribes to isRunning to toggle between welcome screen and grid.
- Renders child panels without passing props; each panel reads from the store via selector hooks.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

### AnimatedCard
- Purpose: Shared card wrapper providing consistent header, content area, and empty state handling.
- Props:
  - title: Card title text
  - icon: Optional SVG icon
  - accentColor: One of indigo, cyan, purple, amber, green, rose
  - isEmpty: Flag to show empty message
  - emptyMessage: Text to display when empty
  - children: Card content
- Animation: Entrance animation on mount; supports additional motion props passed through.
- Styling: Border, background, and glow classes derived from accent color; empty state centered message.

**Section sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

### CallStack
- Purpose: Visualizes the current call stack frames.
- Data source: Selector hook returns current step’s callStack array.
- Rendering:
  - Reverses frames so the active frame appears at the top.
  - Highlights the active frame with a vertical accent bar using layoutId for smooth transitions.
  - Shows function name, args, return value, and flags for async/suspended.
- Animations: Pop-layout transitions with spring easing; staggered entrance per frame.

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L159-L162)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)

### ExecutionContext
- Purpose: Displays variables in the active execution context and its ancestors.
- Data source: Selector returns contexts array and activeContextId; computes flattened variables by walking up the parent chain.
- Rendering:
  - Shows active scope name and type.
  - Lists variables with kind badges (const, let, param, var) and serialized values.
  - Skips built-ins like console and undefined.
- Animations: Staggered entrance per variable with horizontal slide.

**Section sources**
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L164-L170)
- [types.ts](file://src/engine/stepper/types.ts#L15-L28)
- [types.ts](file://src/engine/stepper/types.ts#L128-L161)

### EventLoop
- Purpose: Visualizes the current event loop phase with an animated circular indicator.
- Data source: Selector returns eventLoopPhase string.
- Rendering:
  - Draws a circular SVG path with a rotating animated arc and center dot indicator.
  - Displays the current phase label with color matching the phase.
  - Includes a legend mapping colors to components.
- Animations: Continuous rotation when not idle; pulsing center dot and arrow.

**Section sources**
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L187-L190)
- [types.ts](file://src/engine/stepper/types.ts#L59-L67)

### WebAPIs
- Purpose: Shows pending Web API operations with progress indication.
- Data source: Selector returns current step’s webAPIs array.
- Rendering:
  - Lists each operation with type, elapsed/total timing, and callback description.
  - Progress bar reflects elapsed vs delay.
- Animations: Spring-based entrance and exit; staggered per item.

**Section sources**
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L172-L175)
- [types.ts](file://src/engine/stepper/types.ts#L31-L39)

### TaskQueue
- Purpose: Displays queued macrotasks awaiting execution.
- Data source: Selector returns current step’s taskQueue array.
- Rendering:
  - Highlights the first task with a green accent.
  - Shows label and source; includes a small note about execution order relative to microtasks.
- Animations: Spring-based entrance with slight stagger.

**Section sources**
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L177-L180)
- [types.ts](file://src/engine/stepper/types.ts#L42-L47)

### MicrotaskQueue
- Purpose: Displays queued microtasks with categorized types.
- Data source: Selector returns current step’s microtaskQueue array.
- Rendering:
  - Highlights the first microtask with a purple accent.
  - Shows label and colored badge indicating type (then, catch, finally, await).
- Animations: Spring-based entrance with stagger.

**Section sources**
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L182-L185)
- [types.ts](file://src/engine/stepper/types.ts#L50-L56)

### ConsoleOutput
- Purpose: Renders live console output entries.
- Data source: Directly reads consoleOutput from the store.
- Rendering:
  - Each entry grouped by type (log, error, warn, info) with distinct styles.
  - Arguments rendered with appropriate quoting for strings.
- Animations: Staggered horizontal slide for new entries.

**Section sources**
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L32)
- [types.ts](file://src/engine/stepper/types.ts#L69-L73)

### StepDescription
- Purpose: Provides contextual description for the current step, step count, and progress.
- Data source: Reads currentStep and steps length from the store; uses a selector for current step state.
- Rendering:
  - Shows step index and total steps.
  - Displays current line number when available.
  - Shows a description paragraph and a progress bar reflecting completion percentage.
- Animations: Smooth transition on step change.

**Section sources**
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L153-L157)
- [types.ts](file://src/engine/stepper/types.ts#L76-L90)

## Dependency Analysis
- Component coupling:
  - All panels depend on the central store via selector hooks, minimizing cross-panel coupling.
  - VisualizerLayout composes panels without prop drilling.
- External libraries:
  - Framer Motion powers all animations and transitions.
  - Tailwind CSS provides responsive layout and theming.
- Data model:
  - StepState encapsulates all execution snapshots, including callStack, executionContexts, webAPIs, queues, eventLoopPhase, and consoleOutput.

```mermaid
classDiagram
class VisualizerStore {
+boolean isRunning
+StepState[] steps
+number currentStep
+ConsoleOutput[] consoleOutput
+runCode()
+nextStep()
+prevStep()
+goToStep(step)
+reset()
}
class CallStack {
+selector : useCallStack()
}
class ExecutionContext {
+selector : useExecutionContexts()
}
class EventLoop {
+selector : useEventLoopPhase()
}
class WebAPIs {
+selector : useWebAPIs()
}
class TaskQueue {
+selector : useTaskQueue()
}
class MicrotaskQueue {
+selector : useMicrotaskQueue()
}
class ConsoleOutput {
+direct : store.consoleOutput
}
class StepDescription {
+selector : useCurrentStepState()
}
CallStack --> VisualizerStore : "useCallStack()"
ExecutionContext --> VisualizerStore : "useExecutionContexts()"
EventLoop --> VisualizerStore : "useEventLoopPhase()"
WebAPIs --> VisualizerStore : "useWebAPIs()"
TaskQueue --> VisualizerStore : "useTaskQueue()"
MicrotaskQueue --> VisualizerStore : "useMicrotaskQueue()"
ConsoleOutput --> VisualizerStore : "consoleOutput"
StepDescription --> VisualizerStore : "useCurrentStepState()"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L76-L90)

## Performance Considerations
- Efficient re-renders: Each panel subscribes to a narrow slice of state via selector hooks, reducing unnecessary re-renders.
- Animation costs: Staggered animations are used thoughtfully; limit the number of animated items per frame by keeping lists reasonably sized.
- Virtualization: For very long lists, consider virtualizing the scroll areas inside cards to improve scrolling performance.
- CSS animations: Prefer hardware-accelerated properties (transform/opacity) already used by Framer Motion.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- No panels visible:
  - Ensure isRunning is true; otherwise, VisualizerLayout shows a welcome screen.
- Empty panels:
  - Panels show empty messages when their respective slices are empty; confirm the interpreter generated steps and currentStep is advancing.
- Console output missing:
  - Verify consoleOutput is being populated in the store and that the ConsoleOutput panel is subscribed to the store.
- Event loop not animating:
  - Confirm eventLoopPhase is not idle; animations only run when the phase indicates activity.
- Stale data after reset:
  - Call reset to clear state and ensure isRunning is false.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L15-L70)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L136-L150)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L6-L7)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L27-L28)

## Conclusion
The visualization system cleanly separates concerns across panels while sharing a common card wrapper and animation framework. Centralized state ensures panels remain synchronized and responsive. The combination of Framer Motion and Tailwind CSS yields a polished, accessible UI that clearly communicates JavaScript execution dynamics.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Styling and Theming
- Color palette: Dark theme with indigo accents; custom Tailwind config defines dark.* semantic colors and subtle animations.
- Typography: Sans-serif base with optimized legibility.
- Scrollbars: Styled for dark theme consistency.

**Section sources**
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [index.css](file://src/index.css#L1-L60)

### Data Model Reference
- StepState: Snapshot containing callStack, executionContexts, webAPIs, queues, eventLoopPhase, and consoleOutput.
- Types: Strongly typed interfaces for frames, contexts, variables, Web APIs, tasks, microtasks, and console output.

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L3-L175)