# Code Editor Integration

<cite>
**Referenced Files in This Document**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [codeExamples.ts](file://src/utils/codeExamples.ts)
- [App.tsx](file://src/App.tsx)
- [main.tsx](file://src/main.tsx)
- [index.css](file://src/index.css)
- [package.json](file://package.json)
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

## Introduction
This document provides comprehensive documentation for the Monaco Editor integration and code editing capabilities within the JavaScript Visualizer application. It covers the CodeEditor component configuration, Monaco Editor setup, syntax highlighting, and code editing features. The EditorControls component for run, stop, reset, and step controls is detailed, along with keyboard shortcuts, auto-completion, error handling, and code validation. Customization options for themes, font settings, and editor behavior are explained, including examples of editor initialization, event handling, and integration with the visualizer state management.

## Project Structure
The editor integration is organized around several key components and utilities:
- CodeEditor.tsx: The Monaco Editor wrapper component with live line highlighting and editor options
- EditorControls.tsx: Control panel for running, stepping, and resetting code execution
- useKeyboardShortcuts.ts: Global keyboard shortcut handling for navigation and execution
- visualizerStore.ts: Zustand store managing code state, execution steps, and runtime behavior
- codeExamples.ts: Predefined JavaScript examples for quick selection
- App.tsx: Application entry point integrating editor and controls
- index.css: Tailwind CSS and Monaco-specific styling overrides
- package.json: Dependencies including @monaco-editor/react and related packages

```mermaid
graph TB
App["App.tsx<br/>Application Entry Point"] --> CodeEditor["CodeEditor.tsx<br/>Monaco Editor Wrapper"]
App --> EditorControls["EditorControls.tsx<br/>Execution Controls"]
App --> KeyboardShortcuts["useKeyboardShortcuts.ts<br/>Keyboard Shortcuts"]
CodeEditor --> Store["visualizerStore.ts<br/>State Management"]
EditorControls --> Store
KeyboardShortcuts --> Store
EditorControls --> Examples["codeExamples.ts<br/>Predefined Examples"]
CodeEditor --> CSS["index.css<br/>Styling & Theming"]
Store --> Engine["Interpreter.ts<br/>Code Execution Engine"]
Engine --> Types["types.ts<br/>Step State Types"]
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [index.css](file://src/index.css#L1-L60)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [package.json](file://package.json#L1-L37)

## Core Components
This section analyzes the primary components responsible for code editing and execution control.

### CodeEditor Component
The CodeEditor component wraps the Monaco Editor with React integration, providing:
- Live line highlighting during execution
- Configurable editor options (font size, family, scrollbars, padding)
- Read-only mode during execution
- Theme configuration and minimap control
- Automatic layout and word wrapping

Key implementation aspects:
- Uses @monaco-editor/react for seamless React integration
- Maintains editor reference for programmatic control
- Applies active line decorations with custom CSS classes
- Clears decorations when execution stops
- Sets editor options for optimal developer experience

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)

### EditorControls Component
The EditorControls component provides:
- Run/Reset button toggling execution state
- Step navigation (previous/next) with conditional enabling
- Step counter display during execution
- Examples dropdown with predefined JavaScript snippets
- Framer Motion animations for smooth UX

Control logic:
- Conditional rendering based on execution state
- Example selection updates code and resets execution
- Navigation buttons disabled when not applicable
- Step counter shows current position in execution timeline

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

### Keyboard Shortcuts Hook
The useKeyboardShortcuts hook manages:
- Arrow key navigation for stepping through execution
- Enter key with Ctrl/Cmd for run/reset toggle
- Escape key for immediate reset
- Prevention of input capture during text editing

Event handling:
- Listens to window keydown events globally
- Checks target element type to avoid interfering with inputs
- Coordinates with visualizer store actions

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)

### Visualizer Store
The Zustand store manages:
- Code content and execution state
- Step-by-step execution data
- Error handling and reporting
- Auto-play functionality and speed control
- Console output collection

State management:
- Provides selectors for optimized re-renders
- Exposes actions for run, step, and reset operations
- Handles parsing errors and execution limits
- Manages console output synchronization

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Architecture Overview
The editor integration follows a unidirectional data flow with clear separation of concerns:

```mermaid
sequenceDiagram
participant User as "User"
participant Controls as "EditorControls"
participant Store as "visualizerStore"
participant Parser as "AcornParser"
participant Interpreter as "Interpreter"
participant Editor as "CodeEditor"
User->>Controls : Click Run
Controls->>Store : runCode()
Store->>Parser : parseCode(code)
Parser-->>Store : AST
Store->>Interpreter : new Interpreter(AST, code)
Interpreter->>Interpreter : execute()
Interpreter-->>Store : steps[]
Store->>Store : set {isRunning, steps, currentStep}
Store-->>Editor : code, isRunning, currentLine
Editor->>Editor : deltaDecorations(active-line)
Editor-->>User : Highlighted execution line
User->>Controls : Click Next
Controls->>Store : nextStep()
Store->>Store : update currentStep
Store-->>Editor : currentLine
Editor->>Editor : revealLineInCenter()
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L29)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L13-L44)

## Detailed Component Analysis

### CodeEditor Component Analysis
The CodeEditor component implements sophisticated editor integration with the visualizer:

```mermaid
classDiagram
class CodeEditor {
+useVisualizerStore() VisualizerState
+useCurrentLine() number
+editorRef : IStandaloneCodeEditor
+decorationsRef : string[]
+handleEditorMount(editor) void
+useEffect() void
}
class VisualizerState {
+code : string
+isRunning : boolean
+steps : StepState[]
+currentStep : number
+setCode(code) void
+runCode() void
+nextStep() void
+prevStep() void
+reset() void
}
class StepState {
+stepNumber : number
+currentLine : number
+consoleOutput : ConsoleOutput[]
+callStack : CallFrame[]
}
CodeEditor --> VisualizerState : "consumes"
CodeEditor --> StepState : "uses for line highlighting"
```

**Diagram sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L44)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

Key features:
- **Live Line Highlighting**: Uses Monaco's deltaDecorations API to highlight the current execution line
- **Automatic Scrolling**: Reveals the active line in the center of the viewport
- **Theme Integration**: Applies VS Dark theme with custom overrides
- **Read-Only Mode**: Prevents editing during execution to maintain state consistency
- **Responsive Layout**: Automatic layout adjustment for container resizing

**Section sources**
- [CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L13-L44)

### EditorControls Component Analysis
The EditorControls component provides comprehensive execution control:

```mermaid
flowchart TD
Start([User Interaction]) --> Action{"Action Type"}
Action --> |Examples| SelectExample["handleExampleSelect()"]
SelectExample --> UpdateCode["setCode()"]
UpdateCode --> ResetExec["reset()"]
ResetExec --> End([UI Updated])
Action --> |Navigation| NavAction{"Prev/Next?"}
NavAction --> |Prev| PrevStep["prevStep()"]
NavAction --> |Next| NextStep["nextStep()"]
PrevStep --> End
NextStep --> End
Action --> |Run/Reset| RunToggle{"isRunning?"}
RunToggle --> |Yes| Reset["reset()"]
RunToggle --> |No| Run["runCode()"]
Reset --> End
Run --> End
```

**Diagram sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L23-L35)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L77-L139)

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

### Keyboard Shortcuts Implementation
The keyboard shortcuts system provides efficient navigation:

```mermaid
flowchart TD
KeyDown[window.keydown] --> CheckInput{"Target is input?"}
CheckInput --> |Yes| Ignore[Ignore Event]
CheckInput --> |No| Switch{Key Pressed}
Switch --> |ArrowRight| NextStep["nextStep()"]
Switch --> |ArrowLeft| PrevStep["prevStep()"]
Switch --> |Enter+Ctrl| ToggleRun["toggle run/reset"]
Switch --> |Escape| Reset["reset()"]
NextStep --> PreventDefault[preventDefault()]
PrevStep --> PreventDefault
ToggleRun --> PreventDefault
Reset --> PreventDefault
PreventDefault --> StoreAction[Update Store State]
StoreAction --> UIUpdate[UI Updates]
```

**Diagram sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L7-L43)

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)

### Code Examples System
The codeExamples module provides curated JavaScript snippets:

```mermaid
erDiagram
CODE_EXAMPLES {
string name
string code
}
EXAMPLE_KEYS {
enum BASIC
enum FUNCTIONS
enum CALLBACK
enum PROMISES
enum PROMISE_CHAIN
enum ASYNC_AWAIT
enum EVENT_LOOP
enum CLOSURE
enum RECURSION
enum MIXED_ASYNC
}
CODE_EXAMPLES ||--o{ EXAMPLE_KEYS : "contains"
```

**Diagram sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L2-L151)

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Dependency Analysis
The editor integration relies on several key dependencies and their interactions:

```mermaid
graph TB
subgraph "Editor Dependencies"
Monaco["@monaco-editor/react<br/>React Wrapper"]
MonacoCore["monaco-editor<br/>Core Editor"]
end
subgraph "State Management"
Zustand["zustand<br/>Lightweight Store"]
Store["visualizerStore.ts"]
end
subgraph "UI Framework"
React["react<br/>Core Library"]
Motion["framer-motion<br/>Animations"]
Tailwind["tailwindcss<br/>Utility Classes"]
end
subgraph "Parsing & Execution"
Acorn["acorn<br/>JavaScript Parser"]
Interpreter["Interpreter.ts"]
Types["types.ts"]
end
Monaco --> MonacoCore
Store --> Zustand
EditorControls --> Store
CodeEditor --> Store
CodeEditor --> Monaco
EditorControls --> Motion
App --> React
App --> Store
Store --> Interpreter
Interpreter --> Types
Interpreter --> Acorn
App --> Tailwind
```

**Diagram sources**
- [package.json](file://package.json#L12-L20)
- [App.tsx](file://src/App.tsx#L1-L60)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L6)

**Section sources**
- [package.json](file://package.json#L1-L37)

## Performance Considerations
Several performance optimizations are implemented in the editor integration:

- **Efficient Decorations**: Uses deltaDecorations for minimal DOM updates when highlighting active lines
- **Selective Re-renders**: Zustand store selectors prevent unnecessary component re-renders
- **Lazy Loading**: Monaco Editor loads only when needed
- **Memory Management**: Proper cleanup of event listeners and editor references
- **Execution Limits**: Built-in safeguards against infinite loops and excessive step counts

## Troubleshooting Guide

### Common Issues and Solutions

**Editor Not Loading**
- Verify Monaco Editor dependencies are installed
- Check browser console for loading errors
- Ensure proper CSS imports for styling

**Active Line Highlighting Not Working**
- Confirm editor is mounted before applying decorations
- Verify currentLine state is updating correctly
- Check CSS class names match Monaco theme

**Keyboard Shortcuts Not Responding**
- Ensure focus is on the main application window
- Verify no input elements intercepting key events
- Check for conflicting browser extensions

**Execution Errors**
- Review error messages in the banner display
- Check for syntax errors in the code
- Verify execution limits are not exceeded

**Section sources**
- [App.tsx](file://src/App.tsx#L31-L36)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L98)

## Conclusion
The Monaco Editor integration provides a robust foundation for interactive JavaScript code editing within the visualizer. The implementation balances functionality with performance, offering live execution feedback, intuitive controls, and customizable appearance. The modular architecture ensures maintainability while the state management system provides reliable coordination between the editor, execution engine, and visualization components.

Key strengths include:
- Seamless Monaco Editor integration with React
- Comprehensive execution control with keyboard support
- Sophisticated line highlighting and visual feedback
- Extensible example system for quick prototyping
- Responsive design with dark theme optimization
- Efficient state management with selective re-renders

The system is well-suited for educational environments where understanding JavaScript execution flow is paramount, while remaining flexible enough for broader development and debugging scenarios.