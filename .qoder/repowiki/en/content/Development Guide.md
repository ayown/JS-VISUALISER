# Development Guide

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tailwind.config.js](file://tailwind.config.js)
- [postcss.config.js](file://postcss.config.js)
- [src/main.tsx](file://src/main.tsx)
- [src/App.tsx](file://src/App.tsx)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Testing Strategies](#testing-strategies)
9. [Debugging Techniques](#debugging-techniques)
10. [Contribution Guidelines](#contribution-guidelines)
11. [Troubleshooting Guide](#troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction
This guide helps contributors develop and extend the JavaScript Visualizer. It covers local setup with hot reload, linting, TypeScript configuration, and code standards. You will learn how to add new JavaScript features to the interpreter, extend visualization components, modify state management, integrate new Web API operations, and adopt testing and debugging strategies. The document also outlines performance optimization approaches and contribution guidelines to maintain code quality.

## Project Structure
The project is a React + TypeScript application bundled with Vite, styled with Tailwind CSS. The runtime visualization engine is implemented in the engine directory, while the UI is composed of React components organized under src/components. State is managed via Zustand.

```mermaid
graph TB
subgraph "Runtime Engine"
P["Acorn Parser<br/>(AcornParser)"]
I["Interpreter<br/>(Interpreter.ts)"]
SG["StepGenerator<br/>(StepGenerator.ts)"]
T["Types<br/>(types.ts)"]
end
subgraph "UI Layer"
App["App<br/>(App.tsx)"]
VL["VisualizerLayout<br/>(VisualizerLayout.tsx)"]
WAPI["WebAPIs<br/>(WebAPIs.tsx)"]
Store["Zustand Store<br/>(visualizerStore.ts)"]
end
P --> I
I --> SG
I --> T
App --> VL
VL --> WAPI
App --> Store
Store --> I
```

**Diagram sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L120)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L120)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L150)

**Section sources**
- [package.json](file://package.json#L1-L37)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)

## Core Components
- Application bootstrap and routing: The app initializes React DOM and renders the top-level App component.
- State management: A Zustand store encapsulates code, execution state, steps, console output, and playback controls.
- Engine: The interpreter parses code, simulates execution, and records step snapshots. Step generation and types define the execution model.
- UI: VisualizerLayout organizes visualization panels; WebAPIs displays pending browser API operations.

Key responsibilities:
- src/main.tsx: Mounts the app.
- src/App.tsx: Renders header, error banner, editor panel, and visualizer panel.
- src/store/visualizerStore.ts: Orchestrates parsing, interpreter creation, step generation, navigation, and playback.
- src/engine/interpreter/Interpreter.ts: Evaluates AST nodes, manages execution contexts, call stack, Web APIs, queues, and event loop.
- src/engine/stepper/types.ts: Defines step state, execution context, queues, and serialization helpers.
- src/engine/stepper/StepGenerator.ts: Produces ordered step snapshots.
- src/components/visualizer/VisualizerLayout.tsx: Composes visualization panels.
- src/components/visualizer/WebAPIs.tsx: Renders pending Web API operations with progress.

**Section sources**
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L153)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)

## Architecture Overview
The runtime visualization pipeline transforms source code into a sequence of execution steps captured as immutable snapshots. The UI subscribes to the store to render the current step and related subsystems (call stack, execution contexts, queues, and Web APIs).

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant UI as "React UI"
participant Store as "Zustand Store"
participant Parser as "Acorn Parser"
participant Interp as "Interpreter"
participant Steps as "StepGenerator"
Dev->>UI : "Click Run"
UI->>Store : "runCode()"
Store->>Parser : "parseCode(code)"
Parser-->>Store : "AST"
Store->>Interp : "new Interpreter(AST, code)"
Interp->>Steps : "recordStep(initial)"
loop "Statements"
Interp->>Interp : "evaluateNode()"
end
Interp->>Interp : "processEventLoop()"
Interp->>Steps : "recordStep(final)"
Steps-->>Store : "steps[]"
Store-->>UI : "isRunning=true, steps, currentStep"
UI-->>Dev : "Visualize step N"
```

**Diagram sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L9)

## Detailed Component Analysis

### State Management (Zustand Store)
The store holds code, execution state, step history, console output, and playback controls. It orchestrates parsing, interpreter creation, and step navigation.

```mermaid
flowchart TD
Start(["runCode"]) --> Parse["Parse code to AST"]
Parse --> AST{"AST valid?"}
AST --> |No| SetErr["Set error, reset state"]
AST --> |Yes| NewInt["Create Interpreter"]
NewInt --> Exec["Execute -> steps[]"]
Exec --> Save["Save steps, currentStep=0, isRunning=true"]
Save --> End(["Render UI"])
SetErr --> End
```

**Diagram sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### Interpreter and Step Model
The interpreter evaluates AST nodes, maintains execution contexts and the call stack, tracks Web API operations, and simulates the event loop. Step snapshots capture the entire runtime state at each step.

```mermaid
classDiagram
class Interpreter {
-ast
-stepGenerator
-lines
-callStack
-contexts
-activeContextId
-webAPIs
-taskQueue
-microtaskQueue
-eventLoopPhase
-promises
-consoleOutput
-stepCount
-MAX_STEPS
+execute() StepState[]
-recordStep()
-evaluateNode()
-evalCallExpression()
-evalMethodCall()
-processEventLoop()
}
class StepGenerator {
-steps
+addStep()
+getSteps()
+getStepCount()
+getLastStep()
+clear()
}
class Types {
<<interface>> CallFrame
<<interface>> ExecutionContext
<<interface>> WebAPIOperation
<<interface>> Task
<<interface>> Microtask
<<interface>> ConsoleOutput
<<interface>> StepState
+createId()
+serializeValue()
}
Interpreter --> StepGenerator : "records steps"
Interpreter --> Types : "uses"
```

**Diagram sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [src/engine/stepper/StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)

### Visualization Panels
VisualizerLayout composes panels for call stack, execution contexts, event loop, Web APIs, queues, and console output. WebAPIs renders pending browser API operations with progress indicators.

```mermaid
graph LR
VL["VisualizerLayout"] --> CS["CallStack"]
VL --> ECtx["ExecutionContext"]
VL --> EL["EventLoop"]
VL --> WAPI["WebAPIs"]
VL --> MQ["MicrotaskQueue"]
VL --> TQ["TaskQueue"]
VL --> CD["ConsoleOutput"]
```

**Diagram sources**
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)

**Section sources**
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)

## Dependency Analysis
The project uses React, Zustand for state, Acorn for parsing, Monaco Editor for editing, Framer Motion for animations, and Tailwind CSS for styling. Build and linting are handled by Vite, TypeScript, and ESLint.

```mermaid
graph TB
Pkg["package.json"]
Vite["vite.config.ts"]
TS["tsconfig.json"]
Tailwind["tailwind.config.js"]
PostCSS["postcss.config.js"]
Pkg --> Vite
Pkg --> TS
Pkg --> Tailwind
Pkg --> PostCSS
Pkg --> React["react"]
Pkg --> Zustand["zustand"]
Pkg --> Acorn["acorn"]
Pkg --> Monaco["@monaco-editor/react"]
Pkg --> Framer["framer-motion"]
```

**Diagram sources**
- [package.json](file://package.json#L1-L37)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)

**Section sources**
- [package.json](file://package.json#L1-L37)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)

## Performance Considerations
- Safety limits: The interpreter enforces a maximum step count and loop iterations to prevent infinite loops.
- Immutable snapshots: Step state cloning ensures predictable rendering and avoids accidental mutations.
- Efficient rendering: Zustand selectors minimize re-renders by subscribing to specific slices of state.
- Event loop simulation: The event loop tick is bounded to avoid excessive iterations.

Recommendations:
- Keep step counts reasonable; large programs may require tuning limits.
- Prefer shallow updates in UI components to reduce re-renders.
- Avoid heavy computations inside step recording; defer if necessary.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L245-L260)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

## Testing Strategies
- Unit tests for interpreter evaluation functions: Add tests for expression evaluators, function calls, and Web API handlers.
- Snapshot tests for step sequences: Verify that interpreter produces deterministic step sequences for given inputs.
- UI tests for visualization components: Validate rendering of call stacks, queues, and Web APIs.
- Store tests: Test state transitions (run, next, prev, reset) and selector correctness.
- Integration tests: End-to-end flows from code input to step visualization.

Recommended tools:
- React Testing Library for UI tests.
- Vitest for unit and integration tests.
- Mock Web API operations to isolate interpreter logic.

[No sources needed since this section provides general guidance]

## Debugging Techniques
- Console output: Use the console output panel to inspect logs and errors during execution.
- Step-by-step navigation: Use next/previous/goToStep to isolate problematic steps.
- Breakpoints in editor: Use the Monaco editor’s debugging capabilities to set breakpoints.
- Logging in interpreter: Temporarily add logging around critical evaluation branches.
- Store inspection: Inspect current step state and queues to validate assumptions.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L100-L145)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L24-L61)

## Contribution Guidelines
- Branching: Create feature branches from main and merge via pull requests.
- Commit messages: Use imperative mood and concise descriptions.
- Code standards: Follow existing naming conventions and formatting.
- Linting: Run ESLint and fix issues before submitting PRs.
- Formatting: Use Prettier or configured formatter; keep imports organized.
- Documentation: Update inline comments and README for significant changes.

**Section sources**
- [package.json](file://package.json#L9-L10)

## Troubleshooting Guide
Common issues and resolutions:
- No executable code found: Ensure the code contains statements; the store sets an error and resets state when steps length is zero.
- Unknown error during execution: The store catches exceptions and displays the error message.
- Infinite loop or slow execution: The interpreter enforces step and loop limits; simplify code or adjust limits carefully.
- UI not updating: Verify that the store subscribers are used correctly and selectors are not causing unnecessary re-renders.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L82-L97)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)

## Development Environment Setup
- Install dependencies: Use your package manager to install dependencies defined in package.json.
- Local server with hot reload: Run the dev script to start Vite’s development server.
- Build for production: Use the build script to compile TypeScript and bundle assets.
- Preview production build: Use the preview script to serve the production build locally.
- Linting: Use the lint script to run ESLint across the project.

Configuration highlights:
- Vite plugin for React is enabled.
- TypeScript strict mode and unused checks are enabled.
- Tailwind CSS scans relevant files for class usage.

**Section sources**
- [package.json](file://package.json#L6-L11)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L21-L25)
- [tailwind.config.js](file://tailwind.config.js#L3-L6)

## Adding New JavaScript Features to the Interpreter
Steps:
1. Extend evaluation logic in the interpreter to support new AST node types or expressions.
2. Add corresponding step recording to capture semantics for visualization.
3. Update types if new runtime constructs are introduced.
4. Add tests to verify behavior and step sequencing.

Considerations:
- Maintain immutability of step snapshots.
- Keep evaluation functions pure except for side effects recorded in steps.
- Ensure Web API and promise semantics remain consistent.

**Section sources**
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Extending Visualization Components
Steps:
1. Create or update a component under src/components/visualizer.
2. Connect to the store using existing selectors or add new ones.
3. Use motion primitives from Framer Motion for smooth transitions.
4. Style using Tailwind utilities and dark-mode palette.

Best practices:
- Keep components declarative and focused on a single responsibility.
- Use AnimatedCard for consistent card layouts.
- Avoid heavy computations in render; precompute where possible.

**Section sources**
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L1-L65)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Modifying State Management
Steps:
1. Add new state fields to the store slice.
2. Add actions to mutate state and derive derived values.
3. Create selectors for optimized re-renders.
4. Update UI components to consume new state.

Guidelines:
- Keep state flat and serializable.
- Use atomic actions to update related fields.
- Prefer derived selectors for computed values.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)

## Integrating New Web API Operations
Steps:
1. Extend WebAPIOperation type to represent the new operation.
2. Add handler in the interpreter to schedule and simulate the operation.
3. Update the event loop to move completed operations to appropriate queues.
4. Create or update a visualization component to render the operation and progress.

Example pattern:
- Track operation metadata (id, type, delay, elapsed).
- Record steps when scheduling and completing operations.
- Render progress bars and labels in the UI.

**Section sources**
- [src/engine/stepper/types.ts](file://src/engine/stepper/types.ts#L30-L39)
- [src/engine/interpreter/Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [src/components/visualizer/WebAPIs.tsx](file://src/components/visualizer/WebAPIs.tsx#L24-L61)

## Code Standards and Naming Conventions
- File naming: PascalCase for components (e.g., WebAPIs.tsx), kebab-case for utilities and configs.
- Function naming: camelCase for functions and hooks; descriptive names reflecting intent.
- Interfaces and types: PascalCase for interfaces (e.g., ExecutionContext).
- Constants: UPPER_SNAKE_CASE for constants (e.g., MAX_STEPS).
- Imports: Group external, internal, and sibling imports; sort alphabetically within groups.
- Hooks: Prefix custom hooks with use (e.g., useKeyboardShortcuts).

Linting and formatting:
- ESLint is configured; run lint to check and fix issues.
- TypeScript strict mode is enabled; ensure noUnusedLocals and noUnusedParameters are respected.

**Section sources**
- [package.json](file://package.json#L27-L29)
- [tsconfig.json](file://tsconfig.json#L21-L25)

## Conclusion
This guide provides a comprehensive foundation for contributing to the JavaScript Visualizer. By following the setup instructions, understanding the architecture, and adhering to the code standards, you can safely extend the interpreter, visualization components, and state management while maintaining performance and readability.