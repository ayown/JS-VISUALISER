# AST Evaluation and Node Handling

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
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
This document explains how the JavaScript interpreter evaluates Abstract Syntax Tree (AST) nodes and maps AST structure to runtime behavior. It focuses on the evaluateNode method’s switch-based dispatch, recursive traversal of statements and expressions, and how different JavaScript constructs (variables, functions, expressions, control flow, and compound statements) are executed. It also documents the role of location tracking and step recording in the evaluation process, and how the visualizer captures and displays execution steps.

## Project Structure
The interpreter is implemented in a modular way:
- Parser: Generates an AST with location metadata.
- Interpreter: Traverses the AST and executes statements and expressions.
- Stepper: Captures snapshots of execution state at each step.
- Store: Integrates parsing, interpretation, and visualization.

```mermaid
graph TB
Parser["AcornParser.ts<br/>parseCode()"] --> Interpreter["Interpreter.ts<br/>evaluateNode(), evaluateExpression()"]
Interpreter --> StepGen["StepGenerator.ts<br/>addStep(), getSteps()"]
Interpreter --> Types["types.ts<br/>StepState, ExecutionContext, CallFrame"]
Store["visualizerStore.ts<br/>runCode()"] --> Parser
Store --> Interpreter
Examples["codeExamples.ts<br/>Example scripts"] --> Store
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Core Components
- Interpreter: Central evaluator that traverses the AST and executes statements and expressions. It maintains execution contexts, call stacks, and queues for asynchronous operations. It records steps for visualization.
- StepGenerator: Produces immutable snapshots of execution state at each step.
- Stepper Types: Define the shape of execution state snapshots and runtime structures (contexts, frames, queues).
- Parser: Converts source code into an AST with location information.
- Store: Orchestrates parsing, execution, and step navigation for the visualizer.

Key responsibilities:
- Statement evaluation: VariableDeclaration, FunctionDeclaration, ExpressionStatement, ReturnStatement, IfStatement, WhileStatement, ForStatement, BlockStatement.
- Expression evaluation: Literals, Identifiers, Binary/Logical/Unary/Assignment/Update, Member/Call/New, Conditional, TemplateLiteral, Await, Function/Object/Array creation.
- Location tracking: Uses node.loc.start.line to annotate steps with source line numbers.
- Step recording: Captures call stacks, contexts, queues, and console output at each step.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)

## Architecture Overview
The interpreter follows a recursive descent approach:
- Program traversal: The interpreter iterates over the Program body and evaluates each statement.
- Statement dispatch: evaluateNode selects the appropriate handler based on node.type.
- Expression dispatch: evaluateExpression handles expression nodes and returns computed values.
- Control flow: Conditional and loop constructs evaluate guards and bodies recursively.
- Scoping: BlockStatement creates child execution contexts; function calls push call frames and bind parameters.
- Asynchrony: setTimeout/setInterval are modeled as WebAPI operations; Promise.then/catch/finally enqueue microtasks; event loop coordinates microtasks and tasks.

```mermaid
sequenceDiagram
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Interp as "Interpreter.ts"
participant Steps as "StepGenerator.ts"
participant Types as "types.ts"
Store->>Parser : parseCode(code)
Parser-->>Store : Program AST
Store->>Interp : new Interpreter(ast, code)
Interp->>Interp : execute()
Interp->>Interp : evaluateNode(stmt) for each Program.body
Interp->>Interp : evaluateExpression(expr) for expressions
Interp->>Steps : recordStep(description, line)
Steps-->>Store : StepState[]
Store-->>Store : update steps and currentStep
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L6-L13)
- [types.ts](file://src/engine/stepper/types.ts#L75-L90)

## Detailed Component Analysis

### Statement Evaluation Strategy
The interpreter uses a switch-based dispatcher to route statements to specialized handlers. Each handler performs the semantic action and records a step with the source line number.

- VariableDeclaration: Declares variables in the active context, initializing values by evaluating initializer expressions.
- FunctionDeclaration: Stores function references with closure context information.
- ExpressionStatement: Evaluates the contained expression and discards the result.
- ReturnStatement: Computes the return value and signals completion to enclosing functions.
- IfStatement: Evaluates the test condition and recurses into the consequent or alternate branch.
- WhileStatement: Iteratively evaluates the body while the test condition is truthy.
- ForStatement: Handles initialization, test, update, and body with loop limits.
- BlockStatement: Creates a child execution context and evaluates statements in order.

```mermaid
flowchart TD
Start(["evaluateNode(node)"]) --> Switch{"node.type"}
Switch --> |VariableDeclaration| VarDecl["evalVariableDeclaration()"]
Switch --> |FunctionDeclaration| FuncDecl["evalFunctionDeclaration()"]
Switch --> |ExpressionStatement| ExprStmt["evalExpressionStatement()"]
Switch --> |ReturnStatement| RetStmt["evalReturnStatement()"]
Switch --> |IfStatement| IfStmt["evalIfStatement()"]
Switch --> |WhileStatement| WhileStmt["evalWhileStatement()"]
Switch --> |ForStatement| ForStmt["evalForStatement()"]
Switch --> |BlockStatement| BlockStmt["evalBlockStatement()"]
Switch --> |Other| EvalExpr["evaluateExpression(node)"]
VarDecl --> Record["recordStep()"]
FuncDecl --> Record
ExprStmt --> Record
RetStmt --> Record
IfStmt --> Record
WhileStmt --> Record
ForStmt --> Record
BlockStmt --> Record
EvalExpr --> Record
Record --> End(["Return"])
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

### Expression Evaluation Strategy
Expressions are evaluated by a second dispatcher that covers all ECMAScript expression forms. Handlers compute values and may trigger side effects (e.g., function calls, assignments, console output).

- Literals: Return their literal values.
- Identifiers: Resolve in the active and parent contexts.
- Binary/Logical/Unary/Assignment/Update: Compute arithmetic/logical results and update variables when applicable.
- Member/Call/New: Access properties, invoke functions, or construct objects.
- Conditional/Ternary: Evaluate condition and select branch.
- TemplateLiteral: Concatenate quasis and evaluated expressions.
- Await: Inspect pending promises and resume when resolved.
- Function/Object/Array: Create callable functions, plain objects, and arrays.

```mermaid
flowchart TD
EStart(["evaluateExpression(node)"]) --> ESwitch{"node.type"}
ESwitch --> |Literal| Lit["return value"]
ESwitch --> |Identifier| Id["lookupVariable(name)"]
ESwitch --> |BinaryExpression| Bin["evalBinaryExpression()"]
ESwitch --> |LogicalExpression| Log["evalLogicalExpression()"]
ESwitch --> |UnaryExpression| Uni["evalUnaryExpression()"]
ESwitch --> |AssignmentExpression| Ass["evalAssignmentExpression()"]
ESwitch --> |UpdateExpression| Upd["evalUpdateExpression()"]
ESwitch --> |MemberExpression| Mem["evalMemberExpression()"]
ESwitch --> |CallExpression| Cal["evalCallExpression()"]
ESwitch --> |NewExpression| New["evalNewExpression()"]
ESwitch --> |ConditionalExpression| Cond["conditional"]
ESwitch --> |TemplateLiteral| Temp["evalTemplateLiteral()"]
ESwitch --> |AwaitExpression| Await["evalAwaitExpression()"]
ESwitch --> |Function/Object/Array| FunObjArr["evalFunctionExpression()/Object/Array"]
Lit --> EEnd(["value"])
Id --> EEnd
Bin --> EEnd
Log --> EEnd
Uni --> EEnd
Ass --> EEnd
Upd --> EEnd
Mem --> EEnd
Cal --> EEnd
New --> EEnd
Cond --> EEnd
Temp --> EEnd
Await --> EEnd
FunObjArr --> EEnd
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L435-L522)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L886-L931)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1055-L1082)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L435-L522)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L886-L931)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1055-L1082)

### Recursive Traversal Mechanism
Recursive traversal ensures that nested statements and expressions are evaluated in the correct order:
- Program body: iterate and evaluate each statement.
- IfStatement: evaluate test, then recurse into consequent or alternate.
- While/For: evaluate guard/test, then recurse into body; For also updates after each iteration.
- BlockStatement: create child context, evaluate statements, restore context.
- Function calls: push call frame, bind parameters, evaluate function body, pop frame.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Ctx as "ExecutionContext"
participant CS as "CallStack"
Interp->>Interp : evaluateNode(stmt)
alt IfStatement
Interp->>Interp : evaluateExpression(test)
Interp->>Interp : evaluateNode(consequent/alternate)
else While/For
loop while guard/test
Interp->>Interp : evaluateNode(body)
Interp->>Interp : evaluateExpression(update) (for)
end
else BlockStatement
Interp->>Ctx : create child context
Interp->>Interp : evaluateNode(stmt) for each
Interp->>Ctx : restore parent context
else FunctionDeclaration
Interp->>Ctx : store function reference
end
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L233-L291)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L233-L291)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)

### Node Type Detection and Dispatch
The interpreter relies on Acorn’s node.type field to dispatch to the correct handler. The dispatch logic is centralized in evaluateNode and evaluateExpression, which branch on node.type and call specialized methods.

- Statement dispatch: VariableDeclaration, FunctionDeclaration, ExpressionStatement, ReturnStatement, IfStatement, WhileStatement, ForStatement, BlockStatement.
- Expression dispatch: Literal, Identifier, Binary/Logical/Unary/Assignment/Update, Member/Call/New, Conditional/Ternary, TemplateLiteral, Await, Function/Object/Array.

Location tracking:
- getLineNumber(node) reads node.loc.start.line to annotate steps with precise source lines.

Step recording:
- recordStep(description, line) captures a snapshot of the current execution state and appends it to the step history.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L155-L178)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L321-L379)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L133-L135)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

### Execution Semantics Mapping
Different JavaScript constructs map to execution semantics as follows:
- VariableDeclaration: Creates entries in the active execution context; initializer expressions are evaluated.
- FunctionDeclaration: Stores function objects with parameter lists, body, and closure context.
- ExpressionStatement: Evaluates expression for side effects; common in console.log and arithmetic.
- ReturnStatement: Propagates return values up the call stack and halts further execution in the current frame.
- IfStatement: Branch selection based on boolean evaluation of the test.
- WhileStatement: Repeated evaluation of the body while the test is truthy; guarded against infinite loops.
- ForStatement: Initialization, test, update, and body with configurable parts; guarded against infinite loops.
- BlockStatement: Scoped evaluation with a fresh child context.
- AssignmentExpression: Updates variables in the nearest enclosing scope; enforces const immutability.
- MemberExpression: Property access on objects or arrays.
- CallExpression: Direct function calls, method calls, and built-in APIs (setTimeout, console methods).
- NewExpression: Constructor invocation; Promise constructor runs executor and tracks state.
- ConditionalExpression: Ternary operator semantics.
- TemplateLiteral: String interpolation.
- AwaitExpression: Resumes when a resolved promise is encountered.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L489-L512)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L886-L931)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1055-L1082)

### Location Tracking and Step Recording
Location tracking:
- getLineNumber(node) extracts the source line number from node.loc.start.line for accurate step attribution.

Step recording:
- recordStep(description, line) increments a step counter, clones execution contexts, and stores snapshots with call stacks, queues, and console output.
- StepGenerator manages step numbering and retrieval.

Integration:
- visualizerStore orchestrates parsing, interpreter execution, and step exposure to the UI.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L133-L135)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L3-L26)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

### Example Execution Patterns
Below are representative AST patterns and their execution steps:

- Variable declaration and assignment:
  - AST: VariableDeclaration with initializer.
  - Execution: Declare variable in active context; evaluate initializer; record step with line number.

- Function declaration and call:
  - AST: FunctionDeclaration and CallExpression.
  - Execution: Store function reference; on call, push call frame, bind parameters, evaluate body, record call and return.

- Conditional branching:
  - AST: IfStatement with test and branches.
  - Execution: Evaluate test; choose consequent or alternate; record condition check and branch taken.

- Loop iteration:
  - AST: WhileStatement or ForStatement.
  - Execution: Evaluate guard/test; enter body; record iteration; For updates after each iteration.

- Promise and microtasks:
  - AST: new Promise and .then/.catch.
  - Execution: Executor runs synchronously; then/catch register callbacks; microtasks queued; event loop processes microtasks.

- Await:
  - AST: AwaitExpression.
  - Execution: If promise is resolved, return value; otherwise, pause and resume when resolved.

These patterns are derived from the interpreter’s dispatch logic and are demonstrated in the example scripts.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)

## Dependency Analysis
The interpreter depends on:
- Parser for AST generation with locations.
- StepGenerator and types for step snapshots and runtime structures.
- Store for orchestration and UI integration.

```mermaid
graph TB
Acorn["AcornParser.ts"] --> Interp["Interpreter.ts"]
Interp --> StepGen["StepGenerator.ts"]
Interp --> Types["types.ts"]
Store["visualizerStore.ts"] --> Acorn
Store --> Interp
Store --> Types
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L32)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L14)
- [StepGenerator.ts](file://src/engine/stepper/StepGenerator.ts#L1-L27)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L32)

## Performance Considerations
- Step limits: The interpreter enforces a maximum step count and loop iteration limits to prevent infinite loops and excessive computation.
- Snapshot cloning: Execution contexts are cloned for each step to maintain immutable snapshots; this adds overhead proportional to the number of variables and contexts.
- Event loop simulation: The event loop processes microtasks and timers; limits are enforced to avoid long-running simulations.

Recommendations:
- Prefer simpler examples for large programs to reduce step count.
- Use early returns and break conditions in loops to minimize iterations.
- Limit deep recursion depth to avoid excessive call stack growth.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L105-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L246-L258)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L272-L290)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

## Troubleshooting Guide
Common issues and remedies:
- Infinite loops: The interpreter throws an error when loop iteration limits are exceeded. Review loop guards and update expressions.
- Excessive steps: Increase MAX_STEPS cautiously; consider simplifying code to reduce step count.
- Uninitialized variables: Lookup falls back to built-ins; undefined identifiers return undefined. Ensure variables are declared before use.
- Constant reassignment: Attempting to reassign const variables throws an error. Use let/var for mutable bindings.
- Event loop stalls: Ensure setTimeout/setInterval callbacks are scheduled and that microtasks are processed.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L105-L109)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L246-L258)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L272-L290)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L423)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

## Conclusion
The interpreter implements a clear, extensible evaluation model:
- A dual-dispatch system routes statements and expressions to specialized handlers.
- Recursive traversal ensures correct scoping and control flow.
- Location tracking and step recording provide precise, visualizable execution traces.
- Asynchronous constructs are modeled with WebAPIs, queues, and an event loop.

This foundation enables rich visualizations of JavaScript execution, including variable lifecycles, function calls, control flow, and asynchronous behavior.