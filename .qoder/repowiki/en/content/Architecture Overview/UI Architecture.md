# UI Architecture

<cite>
**Referenced Files in This Document**
- [App.tsx](file://src/App.tsx)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [index.css](file://src/index.css)
- [tailwind.config.js](file://tailwind.config.js)
- [codeExamples.ts](file://src/utils/codeExamples.ts)
- [main.tsx](file://src/main.tsx)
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
This document describes the UI architecture of the JS Visualizer’s frontend layer. It focuses on the React component hierarchy starting from the root App component, detailing how the CodeEditor integrates with EditorControls, how the VisualizerLayout composes the execution visualization panels, and how shared UI elements like AnimatedCard unify presentation. It also explains the dual-panel layout system, responsive design principles, error banner implementation, component prop relationships, event handling patterns, Monaco Editor integration, and the styling architecture using Tailwind CSS and the dark theme.

## Project Structure
The UI is organized around a root App container that orchestrates two primary areas:
- Editor panel: CodeEditor and EditorControls
- Visualizer panel: VisualizerLayout and its constituent panels (CallStack, ExecutionContext, EventLoop, WebAPIs, TaskQueue, MicrotaskQueue, ConsoleOutput)

```mermaid
graph TB
subgraph "Root"
APP["App.tsx"]
end
subgraph "Editor Area"
CODE["CodeEditor.tsx"]
CTRL["EditorControls.tsx"]
end
subgraph "Visualizer Area"
LAYOUT["VisualizerLayout.tsx"]
CALL["CallStack.tsx"]
CTX["ExecutionContext.tsx"]
EL["EventLoop.tsx"]
WEB["WebAPIs.tsx"]
TQ["TaskQueue.tsx"]
MTQ["MicrotaskQueue.tsx"]
CON["ConsoleOutput.tsx"]
end
subgraph "Shared"
CARD["AnimatedCard.tsx"]
end
APP --> CODE
APP --> CTRL
APP --> LAYOUT
LAYOUT --> CALL
LAYOUT --> CTX
LAYOUT --> EL
LAYOUT --> WEB
LAYOUT --> TQ
LAYOUT --> MTQ
LAYOUT --> CON
CALL --> CARD
CTX --> CARD
WEB --> CARD
TQ --> CARD
MTQ --> CARD
CON --> CARD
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
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Core Components
- App: Root container managing layout, header, error banner, and dual-panel content area. It wires keyboard shortcuts and renders the editor and visualizer panels.
- CodeEditor: Monaco Editor wrapper responsible for code editing, live line highlighting during stepping, and read-only behavior while running.
- EditorControls: Control panel for running/resetting, stepping forward/backward, step counter display, and example selection.
- VisualizerLayout: Orchestrates the visualization grid and empty-state messaging, rendering the CallStack, ExecutionContext, EventLoop, WebAPIs, TaskQueue, MicrotaskQueue, and ConsoleOutput.
- AnimatedCard: Shared card component with animated transitions, optional empty state, and configurable accent colors.

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

## Architecture Overview
The UI follows a unidirectional data flow pattern:
- App subscribes to global state via the visualizer store and passes derived props to child components.
- EditorControls triggers actions in the store (run, next, previous, reset).
- CodeEditor updates the code and highlights the current line based on the current step.
- VisualizerLayout conditionally renders either an empty-state message or a structured grid of panels, each consuming selectors from the store.

```mermaid
sequenceDiagram
participant U as "User"
participant C as "EditorControls.tsx"
participant S as "visualizerStore.ts"
participant E as "CodeEditor.tsx"
participant V as "VisualizerLayout.tsx"
U->>C : Click "Run" or "Reset"
C->>S : runCode() / reset()
S-->>E : code, isRunning, currentStep
E->>E : Highlight current line<br/>Reveal line in center
S-->>V : isRunning, steps, currentStep
V->>V : Render empty state or grid
C->>S : nextStep() / prevStep()
S-->>E : Updated currentStep
S-->>V : Updated currentStep
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Detailed Component Analysis

### App Container and Layout
- Dual-panel layout: Left 50% for CodeEditor, right 50% for VisualizerLayout.
- Header: Branding and EditorControls.
- Error banner: Conditionally rendered when the store holds an error message.
- Responsive design: Uses percentage-based widths and flexbox; main content fills viewport height minus header height.

```mermaid
flowchart TD
Start(["App render"]) --> Header["Render Header<br/>Brand + EditorControls"]
Header --> ErrorBanner{"Has error?"}
ErrorBanner --> |Yes| ShowError["Render red error banner"]
ErrorBanner --> |No| SkipError["Skip error banner"]
ShowError --> Main["Main content area"]
SkipError --> Main
Main --> EditorPanel["Left panel: Code Editor"]
Main --> VisualizerPanel["Right panel: Visualizer"]
EditorPanel --> Editor["CodeEditor"]
VisualizerPanel --> Layout["VisualizerLayout"]
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)

### CodeEditor Integration with Monaco
- Mounts Monaco Editor with a dark theme and custom options (font family, line numbers, padding, scrollbars, read-only during execution).
- Highlights the current line during stepping and centers it in the viewport.
- Clears decorations when execution stops.

```mermaid
sequenceDiagram
participant Store as "visualizerStore.ts"
participant Editor as "CodeEditor.tsx"
participant Monaco as "@monaco-editor/react"
Store-->>Editor : code, isRunning, currentLine
Editor->>Monaco : Mount editor with options
Store-->>Editor : currentLine update
Editor->>Monaco : deltaDecorations()<br/>revealLineInCenter()
Store-->>Editor : isRunning=false
Editor->>Monaco : Clear decorations
```

**Diagram sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [index.css](file://src/index.css#L1-L60)

### EditorControls and Event Handling
- Provides Examples dropdown with code samples from codeExamples.
- Step navigation: Previous/Next buttons disabled when not applicable.
- Run/Reset toggles execution lifecycle.
- Keyboard shortcuts hook is initialized at the root.

```mermaid
flowchart TD
UI["EditorControls.tsx"] --> Run{"Is Running?"}
Run --> |Yes| Reset["reset()"]
Run --> |No| Exec["runCode()"]
UI --> Prev["prevStep()"]
UI --> Next["nextStep()"]
UI --> Examples["Load example code"]
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

### VisualizerLayout Composition
- Empty state: Prominent message encouraging the user to run code.
- Running state: Grid layout with:
  - Top-left: CallStack and ExecutionContext
  - Top-right: EventLoop and WebAPIs
  - Bottom row: MicrotaskQueue and TaskQueue
  - Footer-like: ConsoleOutput
- Uses motion animations for entrance and transitions.

```mermaid
graph TB
L["VisualizerLayout.tsx"] --> Empty{"isRunning?"}
Empty --> |No| Intro["Welcome message + tips"]
Empty --> |Yes| Grid["2x2 grid + queues + console"]
Grid --> CS["CallStack.tsx"]
Grid --> EX["ExecutionContext.tsx"]
Grid --> EL["EventLoop.tsx"]
Grid --> WA["WebAPIs.tsx"]
Grid --> MQ["MicrotaskQueue.tsx"]
Grid --> TQ["TaskQueue.tsx"]
Grid --> CO["ConsoleOutput.tsx"]
```

**Diagram sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

### Shared AnimatedCard Pattern
- Provides a consistent card shell with animated entrance, optional empty state, and accent color theming.
- Used by CallStack, ExecutionContext, WebAPIs, TaskQueue, MicrotaskQueue, and ConsoleOutput to maintain visual coherence.

```mermaid
classDiagram
class AnimatedCard {
+string title
+ReactNode children
+ReactNode icon
+string accentColor
+boolean isEmpty
+string emptyMessage
}
class CallStack
class ExecutionContext
class WebAPIs
class TaskQueue
class MicrotaskQueue
class ConsoleOutput
CallStack --> AnimatedCard : "wraps"
ExecutionContext --> AnimatedCard : "wraps"
WebAPIs --> AnimatedCard : "wraps"
TaskQueue --> AnimatedCard : "wraps"
MicrotaskQueue --> AnimatedCard : "wraps"
ConsoleOutput --> AnimatedCard : "wraps"
```

**Diagram sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)

**Section sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

### Individual Visualizer Panels
- CallStack: Displays function frames with active frame highlighting and metadata (suspended, async).
- ExecutionContext: Renders variables across active and parent scopes with kind badges and serialized values.
- WebAPIs: Shows pending browser API timers/calls with progress bars.
- TaskQueue and MicrotaskQueue: List queued callbacks with prioritization cues.
- EventLoop: Animated SVG visualization of the event loop phases.
- ConsoleOutput: Renders console logs with colored severity styling.

```mermaid
graph LR
CS["CallStack.tsx"] --> |uses| AC["AnimatedCard.tsx"]
EX["ExecutionContext.tsx"] --> |uses| AC
WA["WebAPIs.tsx"] --> |uses| AC
TQ["TaskQueue.tsx"] --> |uses| AC
MTQ["MicrotaskQueue.tsx"] --> |uses| AC
CO["ConsoleOutput.tsx"] --> |uses| AC
EL["EventLoop.tsx"] --> |standalone| Dark["Dark theme visuals"]
```

**Diagram sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)

## Dependency Analysis
- App depends on EditorControls, CodeEditor, and VisualizerLayout.
- VisualizerLayout composes multiple domain-specific panels.
- All panels depend on AnimatedCard for consistent presentation.
- All components consume the visualizer store via selector hooks.
- CodeEditor integrates with Monaco Editor and applies custom CSS overrides for the editor theme and active line highlighting.

```mermaid
graph TB
APP["App.tsx"] --> CTRL["EditorControls.tsx"]
APP --> CODE["CodeEditor.tsx"]
APP --> LAYOUT["VisualizerLayout.tsx"]
LAYOUT --> CALL["CallStack.tsx"]
LAYOUT --> CTX["ExecutionContext.tsx"]
LAYOUT --> EL["EventLoop.tsx"]
LAYOUT --> WEB["WebAPIs.tsx"]
LAYOUT --> TQ["TaskQueue.tsx"]
LAYOUT --> MTQ["MicrotaskQueue.tsx"]
LAYOUT --> CON["ConsoleOutput.tsx"]
CALL --> CARD["AnimatedCard.tsx"]
CTX --> CARD
WEB --> CARD
TQ --> CARD
MTQ --> CARD
CON --> CARD
CODE --> STORE["visualizerStore.ts"]
CTRL --> STORE
LAYOUT --> STORE
CALL --> STORE
CTX --> STORE
WEB --> STORE
TQ --> STORE
MTQ --> STORE
CON --> STORE
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [index.css](file://src/index.css#L1-L60)

## Performance Considerations
- Efficient re-renders: Store exposes selector hooks (e.g., useCallStack, useExecutionContexts) to subscribe only to relevant slices of state.
- Conditional rendering: VisualizerLayout switches between empty-state and grid layouts based on execution state.
- Animation throttling: Framer Motion animations are scoped to lists and cards; delays are used to stagger list items.
- Monaco Editor optimizations: Automatic layout, minimap disabled, and read-only editor during execution reduce overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Error banner appears when the store holds an error. Clearing the code resets the error state.
- If the editor does not highlight the current line, verify that stepping is active and currentLine is set.
- If the visualizer grid does not appear, ensure the code compiles and produces steps; otherwise, the layout will remain in the empty-state view.
- For example loading issues, confirm the examples map is correctly imported and keys match the expected types.

**Section sources**
- [App.tsx](file://src/App.tsx#L31-L36)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L12-L44)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L15-L70)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Conclusion
The JS Visualizer’s UI architecture centers on a clean separation of concerns: App manages layout and state integration, EditorControls and CodeEditor handle editing and stepping, and VisualizerLayout composes a responsive, animated visualization grid. Shared UI patterns via AnimatedCard ensure consistency, while the store-driven design enables efficient, predictable updates across components. The styling system leverages Tailwind CSS with a cohesive dark theme and Monaco Editor customizations for a polished developer experience.