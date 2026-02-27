# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tailwind.config.js](file://tailwind.config.js)
- [postcss.config.js](file://postcss.config.js)
- [index.html](file://index.html)
- [src/main.tsx](file://src/main.tsx)
- [src/App.tsx](file://src/App.tsx)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts)
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts)
- [src/index.css](file://src/index.css)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Development Server](#development-server)
5. [Initial Project Structure Walkthrough](#initial-project-structure-walkthrough)
6. [First Run and Basic Usage](#first-run-and-basic-usage)
7. [Quick Start Examples](#quick-start-examples)
8. [Architecture Overview](#architecture-overview)
9. [Troubleshooting](#troubleshooting)
10. [Browser Compatibility](#browser-compatibility)

## Introduction
JS Visualizer is an interactive tool that helps you understand how JavaScript code executes step by step. It visualizes the call stack, execution contexts, event loop, task and microtask queues, and Web APIs interactions in real time. This guide will help you install the project, run it locally, and start exploring JavaScript execution dynamics.

## Prerequisites
- Node.js version matching the project requirements:
  - Engine requirement: Node.js version compatible with the TypeScript target and Vite configuration.
  - The project targets ECMAScript 2020 features and uses modern tooling.
  - Recommended: Node.js 18+ for optimal compatibility with Vite, TypeScript, and React toolchains.

**Section sources**
- [package.json](file://package.json#L1-L37)
- [tsconfig.json](file://tsconfig.json#L1-L30)

## Installation
Follow these steps to install dependencies and prepare your environment:

1. Install dependencies using npm or yarn:
   - Using npm: `npm install`
   - Using yarn: `yarn install`

2. Verify your environment:
   - Ensure Node.js version meets the project requirements.
   - Confirm TypeScript, Vite, and React-related packages are installed as per the package manifest.

3. Optional: Run linting to validate code quality:
   - `npm run lint` or `yarn lint`

**Section sources**
- [package.json](file://package.json#L6-L11)

## Development Server
Start the local development server with hot module replacement:

- Command: `npm run dev` or `yarn dev`
- The app will be served at http://localhost:5173 by default (Vite's default port).

What happens behind the scenes:
- Vite loads the React plugin and serves the React application.
- The entry point initializes the root React component and mounts it to the DOM.

**Section sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [index.html](file://index.html#L11-L14)

## Initial Project Structure Walkthrough
High-level layout of the most important parts of the project:

- Application shell and routing:
  - Root component renders the main layout with header, editor panel, and visualizer panel.
- Editor and visualizer panels:
  - Code editor integrates Monaco Editor with live line highlighting during execution.
  - Visualizer displays call stack, execution contexts, event loop, Web APIs, queues, and console output.
- State management:
  - Zustand store manages code, execution state, steps, console output, and playback controls.
- Execution engine:
  - Parser converts JavaScript code into an AST.
  - Interpreter evaluates statements, tracks runtime state, and generates step snapshots.
- Styling:
  - Tailwind CSS with a custom dark theme and PostCSS autoprefixing.

```mermaid
graph TB
A["index.html<br/>Root container"] --> B["src/main.tsx<br/>React root"]
B --> C["src/App.tsx<br/>Main layout"]
C --> D["src/components/editor/CodeEditor.tsx<br/>Monaco editor"]
C --> E["src/components/visualizer/VisualizerLayout.tsx<br/>Visualization grid"]
C --> F["src/store/visualizerStore.ts<br/>Zustand state"]
F --> G["src/engine/parser/AcornParser.ts<br/>AST generation"]
F --> H["src/engine/interpreter/Interpreter.ts<br/>Execution engine"]
H --> I["src/engine/stepper/types.ts<br/>Step types and helpers"]
C --> J["src/hooks/useKeyboardShortcuts.ts<br/>Keyboard controls"]
K["Tailwind CSS<br/>tailwind.config.js"] --> C
L["PostCSS<br/>postcss.config.js"] --> K
M["Global styles<br/>src/index.css"] --> C
```

**Diagram sources**
- [index.html](file://index.html#L1-L16)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [src/index.css](file://src/index.css#L1-L60)

**Section sources**
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [src/index.css](file://src/index.css#L1-L60)

## First Run and Basic Usage
Follow these steps to run your first visualization:

1. Launch the development server:
   - `npm run dev` or `yarn dev`
   - Open http://localhost:5173 in your browser.

2. Load default code:
   - The editor starts with a preloaded example that demonstrates the event loop with setTimeout and Promise callbacks.

3. Run the visualization:
   - Click the Run button or press Ctrl/Cmd + Enter to execute the code and generate steps.

4. Navigate execution:
   - Use the arrow keys to move forward/backward through steps.
   - Alternatively, use the visualizer controls to step through execution.

5. Observe the visualizer panels:
   - Call Stack: Tracks function invocations and returns.
   - Execution Context: Shows variable scopes and values.
   - Event Loop: Displays current phase (idle, executing, checking microtasks, etc.).
   - Web APIs: Lists pending timers and operations.
   - Task/Microtask Queues: Shows scheduled callbacks awaiting execution.
   - Console Output: Mirrors console.log outputs generated during execution.

6. Reset the visualization:
   - Press Escape or click Reset to clear state and return to the initial screen.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L34-L54)
- [src/hooks/useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L12-L102)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L6-L44)

## Quick Start Examples
Explore predefined examples to understand different JavaScript constructs:

- Basic Variables: Declaring and logging primitive values.
- Function Calls: Invoking functions and observing call stack growth/decline.
- Callbacks & setTimeout: Scheduling timers and understanding macrotask timing.
- Promises: Creating promises and chaining then handlers.
- Promise Chain: Chaining multiple .then calls and console output ordering.
- Async/Await: Using async functions and await expressions.
- Event Loop Demo: Demonstrating microtask vs macrotask execution order.
- Closures: Understanding variable scoping and captured values.
- Recursion: Recursive function calls and stack frames.
- Mixed Async: Combining timers and promises to observe complex scheduling.

To load an example:
- Use the example selector in the editor to choose a category.
- Click Run to visualize the selected example.

**Section sources**
- [src/utils/codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

## Architecture Overview
The system is structured around a React frontend with a custom execution engine:

- Frontend:
  - React components render the editor and visualization panels.
  - Zustand store orchestrates parsing, interpretation, and playback.
  - Monaco Editor provides code editing with syntax highlighting and line highlighting.
- Engine:
  - Parser builds an AST from JavaScript code.
  - Interpreter traverses the AST, simulates runtime behavior, and records step snapshots.
  - Types define the shape of execution state, queues, and console output.

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "CodeEditor.tsx"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Interp as "Interpreter.ts"
participant Types as "types.ts"
U->>UI : "Edit code"
UI-->>Store : "setCode()"
U->>Store : "runCode()"
Store->>Parser : "parseCode(code)"
Parser-->>Store : "AST"
Store->>Interp : "new Interpreter(AST, code)"
Interp->>Types : "createId(), StepState"
Interp-->>Store : "steps[]"
Store-->>U : "Render VisualizerLayout"
U->>Store : "nextStep()/prevStep()"
Store-->>UI : "Update current step"
```

**Diagram sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [src/engine/parser/AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L76)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L75-L97)

## Troubleshooting
Common setup and runtime issues:

- Node.js version mismatch:
  - Symptom: Build errors or incompatible toolchain behavior.
  - Resolution: Use Node.js 18+ to align with Vite, TypeScript, and React ecosystem requirements.

- Port conflicts:
  - Symptom: Vite fails to start on the default port.
  - Resolution: Change the port via Vite configuration or kill the conflicting process.

- Missing dependencies:
  - Symptom: Import errors or build failures.
  - Resolution: Run `npm install` or `yarn install` to install all dependencies declared in the manifest.

- Syntax errors in code:
  - Symptom: Parser throws a syntax error when running code.
  - Resolution: Fix invalid syntax in the editor; the store catches and displays the error message.

- Infinite loops or excessive execution:
  - Symptom: Interpreter stops early with a safety limit error.
  - Resolution: Review code for infinite loops or very large iterations; the interpreter enforces step limits.

- Editor not highlighting current line:
  - Symptom: Line highlighting does not update during playback.
  - Resolution: Ensure the editor is mounted and the store updates currentLine; the component clears decorations when not running.

- Styles not applied:
  - Symptom: Dark theme or Monaco overrides missing.
  - Resolution: Confirm Tailwind and PostCSS are configured and CSS is imported in the entry point.

**Section sources**
- [package.json](file://package.json#L1-L37)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L94-L98)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L107-L109)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L37-L44)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [src/index.css](file://src/index.css#L1-L60)

## Browser Compatibility
- Modern browsers with JavaScript ES2020 support are recommended.
- The project uses:
  - React 18.x
  - TypeScript 5.x
  - Vite 6.x
  - Tailwind CSS 3.x
- Ensure your browser supports:
  - ES2020 features (e.g., optional chaining, nullish coalescing)
  - Modules and dynamic imports
  - CSS custom properties and Tailwind utilities

[No sources needed since this section provides general guidance]