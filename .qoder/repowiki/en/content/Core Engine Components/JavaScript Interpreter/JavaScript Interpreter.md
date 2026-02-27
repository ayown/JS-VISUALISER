# JavaScript Interpreter

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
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
This document explains the JavaScript Interpreter component that powers the interactive visualization of JavaScript execution. It covers how the interpreter evaluates AST nodes, manages execution contexts and variable scoping, handles synchronous and asynchronous constructs, tracks promises, and records step snapshots for visualization. It also documents built-in function handling, console methods, and Web API operations.

## Project Structure
The interpreter is implemented in a cohesive module under the engine directory. The key pieces are:
- Parser: Converts JavaScript code into an Acorn AST with location metadata.
- Interpreter: Evaluates AST nodes, manages execution contexts, and records steps.
- Stepper: Generates and stores step snapshots for visualization.
- Types: Defines runtime structures for contexts, queues, and step state.

```mermaid
graph TB
Parser["AcornParser.ts<br/>parseCode()"] --> Interpreter["Interpreter.ts<br/>evaluate AST"]
Interpreter --> StepGen["StepGenerator.ts<br/>recordStep()"]
Interpreter --> Types["types.ts<br/>ExecutionContext, CallFrame, Queues"]
StepGen --> Types
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L25)
- [types.ts](file://src/engine/stepper/types.ts#L4-L90)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)

## Core Components
- Interpreter: Central evaluator that traverses AST nodes, manages execution contexts, and records steps.
- StepGenerator: Maintains a sequence of immutable step snapshots.
- Types: Defines execution context, call frames, queues, and step state structures.
- Parser: Produces an AST with location data to drive line-numbered step descriptions.

Key responsibilities:
- AST traversal and evaluation of statements and expressions.
- Execution context creation and variable binding with lexical scoping.
- Built-in function handling (console, setTimeout, setInterval).
- Promise lifecycle tracking and microtask scheduling.
- Event loop simulation to process Web APIs, tasks, and microtasks.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L153)
- [types.ts](file://src/engine/stepper/types.ts#L4-L90)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)

## Architecture Overview
The interpreter follows a stepwise execution model:
- Parse code to an AST.
- Initialize a global execution context.
- Evaluate each top-level statement.
- Record a step snapshot after each significant operation.
- Run an event loop to drain microtasks, move completed timers to the task queue, and execute tasks.

```mermaid
sequenceDiagram
participant P as "AcornParser"
participant I as "Interpreter"
participant SG as "StepGenerator"
participant EL as "Event Loop"
P->>I : "AST(Program)"
I->>SG : "recordStep('Program start')"
loop "Top-level statements"
I->>I : "evaluateNode(stmt)"
I->>SG : "recordStep(...) for each operation"
end
I->>EL : "processEventLoop()"
EL->>EL : "drain microtasks"
EL->>EL : "move timers to task queue"
EL->>EL : "run task"
I->>SG : "recordStep('Program complete')"
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L25)
- [types.ts](file://src/engine/stepper/types.ts#L59-L67)

## Detailed Component Analysis

### AST Evaluation and Statement Handling
The interpreter routes AST nodes to specialized handlers:
- VariableDeclaration: Creates bindings in the active context with proper kind (var/let/const) and initialization state.
- FunctionDeclaration: Stores function references with closure context information.
- ExpressionStatement: Evaluates contained expressions.
- Control flow: IfStatement, WhileStatement, ForStatement, BlockStatement.
- ReturnStatement: Propagates return values up the call stack.

Scoping behavior:
- BlockStatement creates a child execution context with the current context as parent.
- Variable lookup walks up the context chain until found or global.

```mermaid
flowchart TD
Start(["evaluateNode(node)"]) --> Switch{"node.type"}
Switch --> |VariableDeclaration| VarDecl["evalVariableDeclaration()"]
Switch --> |FunctionDeclaration| FuncDecl["evalFunctionDeclaration()"]
Switch --> |ExpressionStatement| ExprStmt["evalExpressionStatement()"]
Switch --> |IfStatement| IfStmt["evalIfStatement()"]
Switch --> |WhileStatement| WhileStmt["evalWhileStatement()"]
Switch --> |ForStatement| ForStmt["evalForStatement()"]
Switch --> |BlockStatement| BlockStmt["evalBlockStatement()"]
Switch --> |Other| EvalExpr["evaluateExpression()"]
EvalExpr --> End(["value"])
VarDecl --> End
FuncDecl --> End
ExprStmt --> End
IfStmt --> End
WhileStmt --> End
ForStmt --> End
BlockStmt --> End
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L319)

### Expression Evaluation and Operators
Expression evaluation supports:
- Literals, Identifiers, Binary/Logical/Unary operators.
- Assignments and updates.
- Member expressions (computed and static).
- Function expressions and arrow functions.
- New expressions (with Promise constructor support).
- Conditional (ternary) and template literals.
- Await expressions.

Built-ins and dynamic resolution:
- lookupVariable checks active context chain and injects built-ins (console, Promise, setTimeout, etc.) when missing.

```mermaid
flowchart TD
EStart(["evaluateExpression(node)"]) --> ESwitch{"node.type"}
ESwitch --> |Literal| LVal["return literal value"]
ESwitch --> |Identifier| IdLookup["lookupVariable(name)"]
ESwitch --> |BinaryExpression| Bin["evalBinaryExpression()"]
ESwitch --> |LogicalExpression| Log["evalLogicalExpression()"]
ESwitch --> |UnaryExpression| Uni["evalUnaryExpression()"]
ESwitch --> |AssignmentExpression| Ass["evalAssignmentExpression()"]
ESwitch --> |UpdateExpression| Upd["evalUpdateExpression()"]
ESwitch --> |CallExpression| Call["evalCallExpression()"]
ESwitch --> |MemberExpression| Mem["evalMemberExpression()"]
ESwitch --> |ArrayExpression| Arr["map elements"]
ESwitch --> |ObjectExpression| Obj["build object"]
ESwitch --> |Arrow/FunctionExpression| Fun["evalFunctionExpression()"]
ESwitch --> |NewExpression| New["evalNewExpression()"]
ESwitch --> |ConditionalExpression| Cond["ternary"]
ESwitch --> |TemplateLiteral| Tmpl["interpolate"]
ESwitch --> |AwaitExpression| Await["evalAwaitExpression()"]
ESwitch -.default.-> Unknown["undefined"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L405)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L405)

### Execution Context Management and Variable Scoping
Execution contexts form a tree:
- Global context is created during initialization.
- Function calls create function contexts with closure context preserved.
- Block statements create block contexts with parent set to the current context.

Variable storage and mutation:
- Variables are stored with name, value, kind, and initialization flag.
- Assignment respects const immutability and updates in-place.
- lookupVariable walks up the parent chain; otherwise resolves built-ins.

```mermaid
classDiagram
class ExecutionContext {
+string id
+string type
+string name
+string|null parentId
+Map~string, VariableInfo~ variables
}
class VariableInfo {
+string name
+unknown value
+enum kind
+boolean initialized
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
ExecutionContext --> VariableInfo : "contains"
CallFrame --> ExecutionContext : "references"
```

**Diagram sources**
- [types.ts](file://src/engine/stepper/types.ts#L14-L28)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L78-L96)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L433)
- [types.ts](file://src/engine/stepper/types.ts#L14-L28)

### Function Calls, Closures, and Return Values
Function invocation:
- Creates a new function context with parameters bound.
- Executes function body (block or expression).
- Restores previous context and returns value.

Closures:
- Function values capture the context ID at definition time.
- lookupVariable uses the captured parent chain to resolve free variables.

Return handling:
- ReturnStatement marks a special sentinel to propagate control up the call stack.

```mermaid
sequenceDiagram
participant C as "Caller Context"
participant F as "Function Context"
participant CS as "CallStack"
C->>CS : "push CallFrame"
C->>F : "create function context"
F->>F : "bind parameters"
F->>F : "evaluate body"
F-->>C : "return value"
C->>CS : "pop CallFrame"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)

### Built-in Functions and Console Methods
Console:
- Records console.log/error/warn calls with arguments and timestamps.
- Adds entries to console output history for visualization.

Timers:
- setTimeout: Registers a Web API operation and schedules a task when the timer completes.
- setInterval: Placeholder for periodic scheduling.

```mermaid
flowchart TD
CallExpr["CallExpression"] --> CheckCallee{"callee.type"}
CheckCallee --> |Identifier| Builtins["lookupVariable()"]
CheckCallee --> |MemberExpression| MethodCall["evalMethodCall()"]
Builtins --> |setTimeout/setInterval| Timers["schedule WebAPI task"]
MethodCall --> |console.method| Console["record console output"]
MethodCall --> |Promise.static| PromiseStatic["resolve/reject"]
MethodCall --> |promise.then/catch/finally| PromiseInst["register callbacks"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L580)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L582-L595)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L524-L595)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L597-L641)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)

### Promise Tracking and Microtasks
Promise lifecycle:
- Promise.resolve/reject create tracked promises with state and callbacks.
- then/catch/finally register callbacks; fulfilled/rejected state enqueues microtasks.
- await pauses evaluation and resumes when the promise settles.

Executor handling:
- new Promise runs the executor synchronously and exposes resolve/reject to the executor context.

```mermaid
sequenceDiagram
participant P as "Promise.resolve/reject"
participant T as "TrackedPromise"
participant MQ as "MicrotaskQueue"
P->>T : "create promise with state/value"
Note over T : "thenCallbacks/catchCallbacks/finallyCallbacks"
T->>MQ : "enqueue microtasks on settle"
MQ-->>T : "execute callbacks"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1068-L1082)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L21-L29)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L765)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1068-L1082)

### Event Loop and Asynchronous Operations
The interpreter simulates the event loop:
- Drains microtasks first.
- Moves completed timers from scheduled timers to the task queue.
- Executes one task per tick.
- Tracks phase transitions for visualization.

```mermaid
flowchart TD
StartEL(["processEventLoop()"]) --> DrainMicro["drain microtaskQueue"]
DrainMicro --> CheckTimers["check scheduledTimers"]
CheckTimers --> MoveToTask["move completed timers to taskQueue"]
MoveToTask --> ExecTask["execute one task from taskQueue"]
ExecTask --> Idle["idle"]
Idle --> MoreWork{"queues not empty?"}
MoreWork --> |Yes| DrainMicro
MoreWork --> |No| EndEL(["done"])
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

### Step Recording Mechanism
Each meaningful operation records a step:
- Immutable snapshot includes call stack, execution contexts, queues, console output, and event loop phase.
- Descriptions annotate each step with human-readable actions.
- Line numbers are derived from AST node locations for precise highlighting.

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
+Node|null currentNode
+EventLoopPhase eventLoopPhase
+ConsoleOutput[] consoleOutput
+HighlightedElement[] highlightedElements
}
class StepGenerator {
+addStep(step)
+getSteps()
+getStepCount()
+getLastStep()
+clear()
}
StepGenerator --> StepState : "stores"
```

**Diagram sources**
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)
- [types.ts](file://src/engine/stepper/types.ts#L122-L125)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [types.ts](file://src/engine/stepper/types.ts#L75-L97)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)

## Dependency Analysis
The interpreter depends on:
- Parser for AST generation with location data.
- StepGenerator for immutable step snapshots.
- Types for runtime structures and serialization helpers.

```mermaid
graph LR
AcornParser["AcornParser.ts"] --> Interpreter["Interpreter.ts"]
Interpreter --> StepGenerator["StepGenerator.ts"]
Interpreter --> Types["types.ts"]
StepGenerator --> Types
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L3)
- [types.ts](file://src/engine/stepper/types.ts#L1-L3)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [types.ts](file://src/engine/stepper/types.ts#L1-L3)

## Performance Considerations
- Safety limits: The interpreter enforces step count and loop iteration caps to prevent infinite loops and excessive computation.
- Serialization: Value serialization avoids heavy object cloning and truncates long outputs for readability.
- Event loop bounds: The event loop iteration cap prevents runaway async processing.

Recommendations:
- Prefer simpler examples for initial learning to reduce step volume.
- Use concise console output to keep visualization clear.
- Avoid deeply nested loops and recursive patterns in examples to stay within limits.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L246-L252)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L272-L278)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1093)
- [types.ts](file://src/engine/stepper/types.ts#L128-L161)

## Troubleshooting Guide
Common issues and remedies:
- Execution limit exceeded: Indicates potential infinite loop or deep recursion. Simplify the example or add early exits.
- Loop iteration limit exceeded: Suggests tight loops without progress. Add counters or conditions to break.
- Uninitialized variables: Accessing identifiers before declaration leads to undefined. Ensure proper declaration order.
- Assignment to const: Attempting to reassign a const throws an error. Change to let/var or remove assignment.
- Missing built-ins: If a built-in is not recognized, verify it is handled in lookupVariable or the specific handler.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L246-L252)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L272-L278)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L418)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L394-L405)

## Conclusion
The JavaScript Interpreter provides a robust foundation for visualizing execution semantics. It faithfully evaluates AST constructs, maintains accurate execution contexts and closures, and models asynchronous behavior via Web APIs, tasks, and microtasks. The step recording mechanism captures detailed snapshots suitable for educational visualization, enabling learners to observe how JavaScript semantics unfold in real time.