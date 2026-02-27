# Advanced Features

<cite>
**Referenced Files in This Document**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [codeExamples.ts](file://src/utils/codeExamples.ts)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx)
- [types.ts](file://src/engine/stepper/types.ts)
- [App.tsx](file://src/App.tsx)
- [index.css](file://src/index.css)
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
10. [Appendices](#appendices)

## Introduction
This document explains the advanced features of the JavaScript Execution Visualizer, focusing on keyboard shortcuts, code examples, customization, accessibility, and productivity enhancements. It also covers configuration options for the visualizer, extension points for adding new features, and performance optimization techniques for complex JavaScript demonstrations.

## Project Structure
The application is a React + TypeScript project using Zustand for state management, Monaco Editor for code editing, and Framer Motion for animations. The advanced features are implemented primarily in:
- Keyboard shortcuts hook
- Store actions for execution control
- Predefined code examples
- Editor controls and visualizer panels
- Theming and accessibility-friendly UI components

```mermaid
graph TB
subgraph "UI Layer"
App["App.tsx"]
EditorControls["EditorControls.tsx"]
CodeEditor["CodeEditor.tsx"]
VisualizerLayout["VisualizerLayout.tsx"]
CallStack["CallStack.tsx"]
EventLoop["EventLoop.tsx"]
AnimatedCard["AnimatedCard.tsx"]
end
subgraph "State & Logic"
Store["visualizerStore.ts"]
Shortcuts["useKeyboardShortcuts.ts"]
Examples["codeExamples.ts"]
Types["types.ts"]
end
subgraph "Styling"
CSS["index.css"]
end
App --> EditorControls
App --> VisualizerLayout
EditorControls --> Store
CodeEditor --> Store
VisualizerLayout --> Store
CallStack --> Store
EventLoop --> Store
EditorControls --> Examples
Shortcuts --> Store
CodeEditor --> CSS
AnimatedCard --> CSS
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [index.css](file://src/index.css#L1-L60)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [package.json](file://package.json#L1-L37)

## Core Components
- Keyboard shortcuts hook: Provides arrow-key navigation and run/reset via Enter/Ctrl/Cmd+Enter, with Escape support. It avoids capturing keystrokes when typing in inputs.
- Visualizer store: Centralized state for code, execution steps, current step, console output, and playback controls (auto-play, speed).
- Code examples: Predefined JavaScript snippets organized by category for quick selection.
- Editor controls: Buttons for running, stepping forward/backward, resetting, and selecting examples.
- Editor: Monaco-based editor with live line highlighting synchronized to the current execution step.
- Visualizer panels: Modular components for call stack, execution contexts, event loop, Web APIs, queues, and console output.

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Architecture Overview
The advanced features integrate through a unidirectional data flow:
- UI triggers actions via buttons and keyboard events.
- The store orchestrates parsing, interpretation, and step generation.
- Panels subscribe to the store to render the current step’s state.
- Editor highlights the active line based on the current step.

```mermaid
sequenceDiagram
participant User as "User"
participant Editor as "CodeEditor.tsx"
participant Controls as "EditorControls.tsx"
participant Shortcuts as "useKeyboardShortcuts.ts"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser"
participant Interpreter as "Interpreter"
participant Panels as "Visualizer Panels"
User->>Controls : Click "Run" or press Ctrl/Cmd+Enter
Controls->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interpreter : new Interpreter(AST, code)
Interpreter-->>Store : steps[]
Store-->>Panels : steps, currentStep, consoleOutput
User->>Shortcuts : Arrow keys / Enter / Escape
Shortcuts->>Store : nextStep()/prevStep()/runCode()/reset()
User->>Editor : Edit code
Editor->>Store : setCode(newCode)
Store-->>Editor : isRunning flag updates UI state
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Detailed Component Analysis

### Keyboard Shortcuts System
- Navigation: Left arrow moves to previous step; Right arrow advances to next step. Both are only active during execution.
- Run/Reset: Ctrl/Cmd+Enter toggles execution (run or reset). Escape resets execution.
- Input protection: Keystrokes are ignored when focused in input or textarea elements.
- Accessibility: Tooltips and button labels indicate keyboard equivalents.

```mermaid
flowchart TD
Start(["Key Down Event"]) --> TargetCheck{"Target is input?"}
TargetCheck --> |Yes| Ignore["Ignore key"]
TargetCheck --> |No| KeySwitch{"Key?"}
KeySwitch --> |ArrowRight| RightCheck{"isRunning?"}
RightCheck --> |Yes| Next["nextStep()"]
RightCheck --> |No| Ignore
KeySwitch --> |ArrowLeft| LeftCheck{"isRunning?"}
LeftCheck --> |Yes| Prev["prevStep()"]
LeftCheck --> |No| Ignore
KeySwitch --> |Enter| CtrlMeta{"Ctrl/Meta pressed?"}
CtrlMeta --> |Yes| RunReset{"isRunning?"}
RunReset --> |Yes| Reset["reset()"]
RunReset --> |No| Run["runCode()"]
KeySwitch --> |Escape| EscCheck{"isRunning?"}
EscCheck --> |Yes| Reset
EscCheck --> |No| Ignore
Next --> End(["Done"])
Prev --> End
Run --> End
Reset --> End
Ignore --> End
```

**Diagram sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L77-L142)

### Code Examples System
- Categories: Basic Variables, Function Calls, Callbacks & setTimeout, Promises, Promise Chain, Async/Await, Event Loop Demo, Closures, Recursion, Mixed Async.
- Selection: Dropdown opens to show all examples; clicking selects and loads code into the editor, then resets the visualizer.
- Extensibility: Add new examples by extending the examples object and optionally updating the selector dropdown rendering.

```mermaid
classDiagram
class CodeExamples {
+basic
+functions
+callback
+promises
+promiseChain
+asyncAwait
+eventLoop
+closure
+recursion
+mixedAsync
}
class EditorControls {
+handleExampleSelect(key)
+setCode(code)
+reset()
}
EditorControls --> CodeExamples : "loads code"
```

**Diagram sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

### Editor and Line Highlighting
- Live highlighting: When running, the editor highlights the current line and centers it in the viewport.
- Read-only during execution: Prevents edits while visualizing to maintain step fidelity.
- Decorations: Uses Monaco deltaDecorations to apply active-line styles.

```mermaid
sequenceDiagram
participant Store as "visualizerStore.ts"
participant Editor as "CodeEditor.tsx"
participant Monaco as "Monaco Editor"
Store-->>Editor : currentLine
Editor->>Monaco : deltaDecorations(old, [{range, options}])
Editor->>Monaco : revealLineInCenter(currentLine)
Store-->>Editor : isRunning=false
Editor->>Monaco : deltaDecorations([], [])
```

**Diagram sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### Visualizer Panels and Accessibility
- Modular panels: Call Stack, Execution Context, Event Loop, Web APIs, Task/Microtask Queues, Console Output.
- Animated cards: Consistent styling and optional accent colors; empty-state messaging improves clarity.
- Event Loop visualization: Animated circular indicator reflects the current phase with color-coded labels.
- Accessibility: Buttons include tooltips and titles indicating keyboard equivalents; animated transitions are smooth but not distracting.

```mermaid
graph LR
Store["visualizerStore.ts"] --> CallStack["CallStack.tsx"]
Store --> EventLoop["EventLoop.tsx"]
Store --> AnimatedCard["AnimatedCard.tsx"]
Store --> VisualizerLayout["VisualizerLayout.tsx"]
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

**Section sources**
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

### Configuration Options and Customization
- Theming: Tailwind-based dark theme with custom overrides for Monaco editor background and active line highlight.
- Editor options: Font family/size, line numbers, minimap disabled, padding, scrollbars, and read-only mode during execution.
- Accent colors: Animated cards accept an accent color prop for consistent theming across panels.
- Auto-play and speed: Store exposes flags and numeric speed for automated stepping.

```mermaid
classDiagram
class IndexCSS {
+background
+scrollbar
+active-line-highlight
}
class CodeEditorOptions {
+fontFamily
+fontSize
+lineNumbers
+readOnly
+scrollbar
}
class AnimatedCard {
+accentColor
+emptyMessage
}
class VisualizerStore {
+autoPlay
+playSpeed
+setAutoPlay()
+setPlaySpeed()
}
```

**Diagram sources**
- [index.css](file://src/index.css#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [index.css](file://src/index.css#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### Extension Points for New Features
- Adding new keyboard shortcuts: Extend the switch statement in the hook and wire new actions to the store.
- New execution phases: Add new step types and update the event loop phase enumeration and panel logic.
- Additional panels: Create a new component and subscribe to relevant store selectors; integrate into the layout grid.
- New examples: Add entries to the examples object and optionally expand the dropdown UI.

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Dependency Analysis
External libraries and their roles:
- Zustand: Global state for code, execution steps, and playback controls.
- Monaco Editor: Code editing with syntax highlighting and decorations.
- Framer Motion: Smooth animations for panels and interactive elements.
- Acorn/Acorn-walk: Parsing and walking the AST for execution simulation.

```mermaid
graph TB
Zustand["zustand"] --> Store["visualizerStore.ts"]
Monaco["@monaco-editor/react"] --> CodeEditor["CodeEditor.tsx"]
Framer["framer-motion"] --> Panels["Visualizer Panels"]
Acorn["acorn / acorn-walk"] --> Parser["AcornParser"]
Store --> Parser
Store --> Interpreter["Interpreter"]
```

**Diagram sources**
- [package.json](file://package.json#L1-L37)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

**Section sources**
- [package.json](file://package.json#L1-L37)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Performance Considerations
- Keep code examples concise: Large scripts increase parsing and execution time. Prefer minimal reproducible examples for complex demos.
- Disable minimap and reduce decorations: Already configured to minimize overhead.
- Limit real-time animations: Use motion sparingly; rely on essential animations for clarity.
- Use memoization and selective re-renders: Store selectors avoid unnecessary re-renders for panels.
- Avoid frequent editor writes: The editor is read-only during execution to prevent re-parsing.
- Optimize step generation: Ensure the interpreter generates only necessary steps for the visualizer.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Keyboard shortcuts not working:
  - Ensure focus is not in an input field.
  - Verify the hook is mounted in the app.
- Run button does nothing:
  - Confirm code compiles; errors appear in the banner.
  - Check that the store’s runCode action is invoked.
- Editor not highlighting:
  - Ensure isRunning is true and currentLine is set.
  - Verify decorations are applied and the editor is mounted.
- Panels not updating:
  - Confirm store selectors are used and the component subscribes to state changes.

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [App.tsx](file://src/App.tsx#L1-L60)

## Conclusion
The visualizer’s advanced features center on efficient, accessible, and customizable control of JavaScript execution visualization. Keyboard shortcuts streamline navigation, predefined examples accelerate learning, and a modular UI enables easy extension. With thoughtful configuration and performance practices, it supports complex demonstrations reliably.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Keyboard Shortcuts Reference
- ArrowLeft: Previous step (during execution)
- ArrowRight: Next step (during execution)
- Ctrl/Cmd+Enter: Run or Reset
- Escape: Reset (during execution)

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L77-L142)

### Code Examples Categories
- Basic Variables
- Function Calls
- Callbacks & setTimeout
- Promises
- Promise Chain
- Async/Await
- Event Loop Demo
- Closures
- Recursion
- Mixed Async

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

### Customization Checklist
- Theming: Adjust Tailwind classes and CSS variables.
- Editor: Tune font, padding, and scrollbar options.
- Panels: Choose accent colors for animated cards.
- Playback: Configure autoPlay and playSpeed via store setters.

**Section sources**
- [index.css](file://src/index.css#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)