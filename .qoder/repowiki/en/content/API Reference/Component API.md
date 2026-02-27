# Component API

<cite>
**Referenced Files in This Document**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx)
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive API documentation for the React components that power the JavaScript execution visualizer. It covers the editor components (CodeEditor, EditorControls), the layout container (VisualizerLayout), and all visualization components (CallStack, ExecutionContext, EventLoop, WebAPIs, TaskQueue, MicrotaskQueue, ConsoleOutput, StepDescription). For each component, we describe props, event handlers, customization options, composition patterns, integration examples, and styling customization. We also explain how the Zustand store feeds data to the components and how the engine’s step state drives the UI.

## Project Structure
The visualizer is organized into three primary areas:
- Editor components: code editing and control panel
- Visualizer components: runtime visualization panels
- Shared components and store: reusable UI and state management

```mermaid
graph TB
subgraph "Editor"
CE["CodeEditor"]
EC["EditorControls"]
end
subgraph "Visualizer"
VL["VisualizerLayout"]
CS["CallStack"]
EX["ExecutionContext"]
EL["EventLoop"]
WA["WebAPIs"]
TQ["TaskQueue"]
MQ["MicrotaskQueue"]
CO["ConsoleOutput"]
SD["StepDescription"]
end
subgraph "Shared"
AC["AnimatedCard"]
end
subgraph "Store"
VS["visualizerStore"]
end
subgraph "Engine Types"
ST["types (StepState, queues, etc.)"]
end
CE --> VS
EC --> VS
VL --> VS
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
WA --> AC
TQ --> AC
MQ --> AC
CO --> AC
VS --> ST
```

**Diagram sources**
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
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Core Components
This section summarizes the primary components and their roles.

- CodeEditor: Monaco-based editor for JavaScript code with live line highlighting during execution.
- EditorControls: Playback controls and example selector for stepping through execution.
- VisualizerLayout: Grid layout orchestrating all visualization panels and step description.
- CallStack: Displays the current call frames with animated transitions and active frame emphasis.
- ExecutionContext: Renders variables in the active scope with kind badges and serialized values.
- EventLoop: Animated visualization of the event loop phase with a rotating indicator.
- WebAPIs: Shows pending browser API operations with progress bars.
- TaskQueue: Lists macrotasks awaiting execution.
- MicrotaskQueue: Lists microtasks awaiting execution with type badges.
- ConsoleOutput: Displays console logs, warnings, errors, and informational messages.
- StepDescription: Shows the current step description and progress.
- AnimatedCard: Reusable card component with customizable accent color and empty state messaging.

**Section sources**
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
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

## Architecture Overview
The visualizer follows a unidirectional data flow:
- The store holds the current code, execution steps, current step index, and console output.
- The engine produces a sequence of StepState snapshots; each snapshot captures the call stack, execution contexts, queues, event loop phase, and console output.
- Components subscribe to the store via selector hooks to render the current step’s data.
- CodeEditor and EditorControls are the primary user interaction points; they update the store and drive the visualization.

```mermaid
sequenceDiagram
participant User as "User"
participant Controls as "EditorControls"
participant Store as "visualizerStore"
participant Engine as "Interpreter/Stepper"
participant UI as "VisualizerLayout + Panels"
User->>Controls : Click "Run" or "Reset"
Controls->>Store : runCode()/reset()
Store->>Engine : parseCode() and execute()
Engine-->>Store : steps[] (StepState[])
Store-->>UI : subscribers re-render with current step
UI-->>User : Updated panels (CallStack, ExecutionContext, etc.)
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Detailed Component Analysis

### CodeEditor
- Purpose: Editable JavaScript code with Monaco editor, live line highlighting during execution, and read-only mode while running.
- Props: None (uses internal Monaco options and store bindings).
- Events:
  - onChange: updates the store’s code.
  - onMount: stores the editor instance for decorations and scrolling.
- Behavior:
  - Highlights the current line with a whole-line decoration and centers it vertically.
  - Clears decorations when not running.
  - Disables editing while execution is in progress.
- Customization options:
  - Editor options include font family, size, padding, scrollbars, tab size, wrapping, and read-only state.
  - Theme is set to a dark theme.
- Integration:
  - Integrates with the store’s code and isReadOnly state.
  - Uses selector hook to track current line for highlighting.

Usage example (conceptual):
- Replace the default code with a custom template by setting the store’s code.
- Disable read-only mode for interactive editing.

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### EditorControls
- Purpose: Control playback and select example code.
- Props: None.
- Events:
  - onClick handlers for previous, run/reset, and next actions.
  - Example dropdown selection triggers code replacement and reset.
- Behavior:
  - Enables/disables navigation based on current step bounds.
  - Toggles between “Run” and “Reset” depending on execution state.
  - Displays step counter while running.
- Customization options:
  - Tailwind classes define button styles and hover effects.
  - Motion animations provide feedback for interactions.
- Integration:
  - Uses store actions: runCode, nextStep, prevStep, reset, setCode.
  - Loads examples from codeExamples utility.

Usage example (conceptual):
- Programmatically trigger runCode to start execution after setting custom code.
- Use the examples dropdown to load prebuilt scenarios.

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### VisualizerLayout
- Purpose: Layout container that renders the step description and visualization panels in a responsive grid.
- Props: None.
- Behavior:
  - When not running, shows a friendly welcome screen with feature highlights.
  - When running, renders StepDescription, CallStack + ExecutionContext, EventLoop + WebAPIs, TaskQueue + MicrotaskQueue, and ConsoleOutput.
- Customization options:
  - Grid layout and spacing are defined via Tailwind classes.
- Integration:
  - Composes all visualization components and depends on store’s isRunning flag.

Usage example (conceptual):
- Wrap VisualizerLayout in a container with fixed height to ensure proper grid sizing.
- Conditionally render only subsets of panels by composing child components independently.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

### CallStack
- Purpose: Render the current call stack with animated transitions and active frame emphasis.
- Props: None (reads from store via selector).
- Behavior:
  - Displays frames in reverse order so the active frame appears first.
  - Highlights the top frame with a colored indicator and special styling.
  - Shows function name, arguments, and optional return value.
- Customization options:
  - Uses AnimatedCard for consistent header, borders, and empty state.
  - Accent color is configured in AnimatedCard.
- Integration:
  - Reads current step’s callStack via selector hook.
  - Uses AnimatePresence for smooth list transitions.

Usage example (conceptual):
- To emphasize a specific frame, ensure it is at the top of the array in the current step state.
- Customize AnimatedCard accentColor to match your theme.

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L159-L162)

### ExecutionContext
- Purpose: Render variables in the active execution context and its ancestors.
- Props: None.
- Behavior:
  - Builds a flattened list of variables by walking up the context parent chain.
  - Skips built-ins like console and undefined.
  - Displays variable kind (const, let, param, var) with color-coded badges and serialized values.
- Customization options:
  - Uses AnimatedCard with accent color for consistent styling.
- Integration:
  - Reads contexts and activeContextId via selector hook.
  - Uses serializeValue utility for readable output.

Usage example (conceptual):
- To inspect a specific scope, set the active context ID in the step state.
- Adjust badge colors by changing AnimatedCard accent color.

**Section sources**
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [types.ts](file://src/engine/stepper/types.ts#L127-L161)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L164-L170)

### EventLoop
- Purpose: Visualize the current event loop phase with an animated circular indicator.
- Props: None.
- Behavior:
  - Maps phase to label, color, and background class.
  - Animates a rotating circle and pulsing center dot while active.
  - Provides a legend mapping colors to components.
- Customization options:
  - Colors are derived from the current phase; adjust accent colors via AnimatedCard if needed.
- Integration:
  - Reads eventLoopPhase via selector hook.

Usage example (conceptual):
- To simulate different phases, update the step state’s eventLoopPhase.
- Combine with StepDescription to contextualize the current phase.

**Section sources**
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L187-L190)

### WebAPIs
- Purpose: Display pending Web API operations with progress indicators.
- Props: None.
- Behavior:
  - Renders each operation with type, elapsed vs. delay, and a progress bar.
  - Animates progress updates.
- Customization options:
  - Uses AnimatedCard with amber accent color.
- Integration:
  - Reads webAPIs via selector hook.

Usage example (conceptual):
- To visualize a timeout, ensure a WebAPIOperation exists in the current step state.
- Adjust progress bar animation timing via motion props.

**Section sources**
- [WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L172-L175)

### TaskQueue
- Purpose: Display macrotasks awaiting execution.
- Props: None.
- Behavior:
  - Renders queued tasks with labels and source.
  - Highlights the first task and adds a note about execution precedence.
- Customization options:
  - Uses AnimatedCard with green accent color.
- Integration:
  - Reads taskQueue via selector hook.

Usage example (conceptual):
- Add tasks to the queue in the engine’s step state to reflect real scheduling.
- Emphasize the next task by placing it at the front of the array.

**Section sources**
- [TaskQueue.tsx](file://src/components/visualizer/TaskQueue.tsx#L1-L64)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L177-L180)

### MicrotaskQueue
- Purpose: Display microtasks awaiting execution.
- Props: None.
- Behavior:
  - Renders microtasks with labels and type badges (then, catch, finally, await).
  - Highlights the first microtask and adds a note about priority.
- Customization options:
  - Uses AnimatedCard with purple accent color.
- Integration:
  - Reads microtaskQueue via selector hook.

Usage example (conceptual):
- Add microtasks to the queue in the engine’s step state.
- Observe precedence over macrotasks in the event loop visualization.

**Section sources**
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L182-L185)

### ConsoleOutput
- Purpose: Display console output with type-specific styling.
- Props: None.
- Behavior:
  - Renders entries with type badges (log, error, warn, info).
  - Serializes arguments for readability.
- Customization options:
  - Uses AnimatedCard with rose accent color.
- Integration:
  - Reads consoleOutput from the store.

Usage example (conceptual):
- Emit console events in the engine to populate this panel.
- Use different log types to differentiate output categories.

**Section sources**
- [ConsoleOutput.tsx](file://src/components/visualizer/ConsoleOutput.tsx#L1-L57)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### StepDescription
- Purpose: Show the current step description and progress.
- Props: None.
- Behavior:
  - Displays step number, total steps, optional line number, and a textual description.
  - Shows a progress bar indicating completion percentage.
- Customization options:
  - Tailwind classes define layout and progress bar styling.
- Integration:
  - Reads currentStep and steps from the store and uses current step state.

Usage example (conceptual):
- Provide a meaningful description for each step in the engine’s step state.
- Use the progress bar to indicate overall execution completion.

**Section sources**
- [StepDescription.tsx](file://src/components/visualizer/StepDescription.tsx#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L157)

### AnimatedCard
- Purpose: Reusable card component for visualization panels.
- Props:
  - title: Card title text.
  - icon?: Optional SVG icon node.
  - accentColor?: One of indigo, cyan, purple, amber, green, rose (default: indigo).
  - isEmpty?: Flag to show empty state.
  - emptyMessage?: Message to display when empty.
  - Additional motion props for framer-motion.
- Behavior:
  - Renders a header with icon and title, and a content area.
  - Applies color classes based on accentColor for borders, text, and glow.
  - Shows emptyMessage when isEmpty is true.
- Customization options:
  - Change accentColor to align with component semantics.
  - Override motion props for animation timing and easing.

Usage example (conceptual):
- Use AnimatedCard to wrap any list or summary panel.
- Switch accentColor per component to maintain visual hierarchy.

**Section sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

## Dependency Analysis
The components depend on the store and engine types as follows:
- Store provides:
  - Code, execution state (isRunning, steps, currentStep), and console output.
  - Actions to run, step forward/backward, jump to step, and reset.
  - Selector hooks for callStack, executionContexts, webAPIs, taskQueue, microtaskQueue, eventLoopPhase, currentLine, and current step state.
- Engine types define the shape of StepState and the data structures for call frames, contexts, queues, and console output.

```mermaid
classDiagram
class VisualizerStore {
+string code
+boolean isRunning
+StepState[] steps
+number currentStep
+ConsoleOutput[] consoleOutput
+runCode() void
+nextStep() void
+prevStep() void
+goToStep(step) void
+reset() void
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
+Map~string, VariableInfo~ variables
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
VisualizerStore --> StepState : "provides current step"
StepState --> CallFrame : "has many"
StepState --> ExecutionContext : "has many"
StepState --> WebAPIOperation : "has many"
StepState --> Task : "has many"
StepState --> Microtask : "has many"
StepState --> ConsoleOutput : "has many"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Performance Considerations
- Prefer selector hooks to minimize re-renders by subscribing to only the needed slice of state.
- Use AnimatePresence and motion components judiciously; excessive animations can impact performance on large lists.
- Keep list lengths bounded (e.g., max-height containers) to avoid rendering very long queues or stacks.
- Avoid frequent deep updates to the store; batch console output and step updates where possible.

## Troubleshooting Guide
- CodeEditor does not highlight the current line:
  - Ensure isRunning is true and currentLine is greater than zero.
  - Verify the editor is mounted and decorations are applied.
- EditorControls buttons are disabled unexpectedly:
  - Check currentStep boundaries against steps length.
  - Confirm isRunning reflects the actual execution state.
- Empty panels:
  - Verify the current step contains the expected data in the store.
  - Ensure selector hooks are returning non-empty arrays.
- Console output missing:
  - Confirm consoleOutput is populated in the current step state.
- Event loop not animating:
  - Ensure eventLoopPhase is not idle; the animation runs only when active.

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L13-L44)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L20-L29)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L157)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L27-L27)

## Conclusion
The visualizer components form a cohesive system where the store supplies immutable snapshots of execution state, and the UI renders dynamic, animated views of the JavaScript runtime. By leveraging selector hooks, reusable cards, and consistent theming, the system remains maintainable and extensible. The provided APIs enable customization of behavior and appearance while preserving a clear separation of concerns.

## Appendices

### Component Composition Patterns
- VisualizerLayout composes all panels and conditionally renders a welcome screen when not running.
- Each panel uses AnimatedCard to standardize headers, borders, and empty states.
- Panels read from the store via selector hooks, enabling fine-grained subscriptions.

**Section sources**
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L13-L83)

### Integration Examples
- Running code programmatically:
  - Use the store’s runCode action after setting custom code.
- Stepping through execution:
  - Use nextStep and prevStep to navigate between steps.
- Loading examples:
  - Select an example from the dropdown to replace code and reset execution.

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L35)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

### Styling Customization Options
- Accent colors:
  - AnimatedCard supports indigo, cyan, purple, amber, green, rose.
- Motion and animations:
  - Framer Motion props can be passed through AnimatedCard to customize entrance/exit animations.
- Tailwind utilities:
  - Panels use grid and spacing utilities for responsive layouts.
  - Progress bars and badges use color utilities for consistent theming.

**Section sources**
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L22-L53)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L72-L101)