# Execution Context and Variable Management

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts)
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
This document explains how the JavaScript interpreter manages execution contexts and variables. It covers the lifecycle of contexts (global, function, and block), variable scoping rules, identifier resolution through the context chain, and how declarations with var, let, and const behave differently. It also documents context switching during function calls, parent-child relationships, closure capture of execution contexts, and practical examples such as nested scopes, hoisting simulation, and context cleanup upon function returns.

## Project Structure
The execution context and variable management logic resides primarily in the interpreter module, with supporting types and visualization components that render the context chain and call stack.

```mermaid
graph TB
subgraph "Engine"
Parser["AcornParser.ts"]
Interpreter["Interpreter.ts"]
Types["types.ts"]
end
subgraph "Visualization"
Store["visualizerStore.ts"]
ExecVis["ExecutionContext.tsx"]
CallVis["CallStack.tsx"]
end
Parser --> Interpreter
Interpreter --> Types
Store --> Interpreter
Store --> ExecVis
Store --> CallVis
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)

## Core Components
- Execution Context Model: Defines context identity, type, parent relationship, and variable storage.
- Variable Information: Tracks name, value, kind (var, let, const, param), and initialization state.
- Global Context Creation: Initializes the global execution context and built-ins.
- Context Switching: Manages active context during function calls and block statements.
- Identifier Resolution: Walks up the context chain to find variable values.
- Variable Declaration Handling: Creates entries for var, let, const, and function declarations.
- Assignment and Mutation: Enforces const immutability and updates values in the correct scope.
- Closures: Capture the declaring context via closureContextId for later access.

**Section sources**
- [types.ts](file://src/engine/stepper/types.ts#L14-L28)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L63-L96)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L433)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L198)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L200-L221)

## Architecture Overview
The interpreter maintains:
- A list of execution contexts with parent-child relationships.
- An active context pointer to determine where declarations go and where lookups start.
- A call stack with frames linking to execution contexts.
- A step generator that records snapshots of execution state, including contexts and call frames.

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
+any value
+string kind
+boolean initialized
}
class CallFrame {
+string id
+string functionName
+any[] args
+any returnValue
+string contextId
+boolean isAsync
+boolean isSuspended
}
class Interpreter {
-ExecutionContext[] contexts
-string activeContextId
-string globalContextId
-CallFrame[] callStack
+execute() StepState[]
+evaluateNode(node) any
+lookupVariable(name) any
+setVariable(name, value) void
+evalVariableDeclaration(node, line) void
+evalBlockStatement(node, line) any
+callFunction(func, args, name, line) any
}
Interpreter --> ExecutionContext : "manages"
Interpreter --> CallFrame : "creates"
ExecutionContext --> VariableInfo : "stores"
```

**Diagram sources**
- [types.ts](file://src/engine/stepper/types.ts#L14-L28)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L1143)

## Detailed Component Analysis

### Global Context Lifecycle
- Initialization: On construction, the interpreter creates a global context with a unique ID, marks it as active, and pushes it onto the contexts list.
- Built-ins: The global context is seeded with console and undefined constants.
- Active Pointer: The global context becomes the active context for top-level execution.

```mermaid
sequenceDiagram
participant App as "App"
participant Store as "visualizerStore.ts"
participant Parser as "AcornParser.ts"
participant Interp as "Interpreter.ts"
App->>Store : "runCode()"
Store->>Parser : "parseCode(code)"
Parser-->>Store : "AST"
Store->>Interp : "new Interpreter(AST, code)"
Interp->>Interp : "Initialize global context"
Interp->>Interp : "Setup global environment"
Store-->>App : "steps"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L14-L31)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L96)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L58-L96)
- [types.ts](file://src/engine/stepper/types.ts#L123-L125)

### Block Context Handling
- Creation: When evaluating a block statement, a new block context is created with the current active context as its parent.
- Activation: The active context switches to the new block context for evaluation of the block’s statements.
- Cleanup: After evaluation, the active context is restored to the previous context; the block context remains in memory for potential closure capture.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Ctx as "ExecutionContext"
participant Block as "BlockStatement"
Interp->>Ctx : "Push block context (parentId=active)"
Interp->>Interp : "Set activeContextId = blockId"
Interp->>Block : "Evaluate block body"
Interp->>Interp : "Restore activeContextId"
Note over Interp,Ctx : "Block context persists for closures"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [types.ts](file://src/engine/stepper/types.ts#L14-L21)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [types.ts](file://src/engine/stepper/types.ts#L14-L21)

### Function Context and Closures
- Context Creation: On function call, a new function context is created with parentId set to the function’s declared closure context (captured at definition time).
- Parameter Binding: Formal parameters are bound as variables in the new function context.
- Call Stack: A call frame is pushed linking the function name, arguments, and the new context.
- Execution: The function body is evaluated within the function context; returns restore the previous active context and pop the call frame.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Func as "FunctionExpression"
participant Ctx as "ExecutionContext"
participant CS as "CallStack"
Interp->>Func : "Evaluate function expression"
Func-->>Interp : "{closureContextId}"
Interp->>Ctx : "Create function context (parentId=closure)"
Interp->>CS : "Push call frame (contextId=functionId)"
Interp->>Ctx : "Bind parameters"
Interp->>Interp : "Execute function body"
Interp->>CS : "Pop frame"
Interp->>Interp : "Restore activeContextId"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L909-L918)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [types.ts](file://src/engine/stepper/types.ts#L14-L21)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L909-L918)
- [types.ts](file://src/engine/stepper/types.ts#L14-L21)
- [types.ts](file://src/engine/stepper/types.ts#L4-L12)

### Variable Scoping and Lookup Hierarchy
- Lookup Strategy: Starting from the active context, the interpreter walks up the parent chain until it finds a variable or reaches the global scope. Built-ins are checked if the variable is not found.
- Assignment Strategy: The interpreter searches the chain for an existing binding. If found and it is not const, it updates the value; otherwise, it creates a var binding in the active context.

```mermaid
flowchart TD
Start(["lookupVariable(name)"]) --> SetId["ctxId = activeContextId"]
SetId --> Loop{"ctxId exists?"}
Loop --> |Yes| LoadCtx["Load context"]
LoadCtx --> HasVar{"ctx.variables.has(name)?"}
HasVar --> |Yes| ReturnVal["Return ctx.value"]
HasVar --> |No| Parent["ctxId = ctx.parentId"]
Parent --> Loop
Loop --> |No| Builtins["Check built-ins (console, undefined, etc.)"]
Builtins --> Done(["Return value"])
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L405)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L433)

### Variable Declaration Handling (var, let, const)
- var: Declared as var in the active context; initialized to the assigned value or undefined if no initializer.
- let: Declared as let in the active context; initialized accordingly.
- const: Declared as const in the active context; assignment enforcement prevents mutation later.
- Function Declarations: Stored as var-like bindings in the active context, capturing the current closure context for potential use in closures.

```mermaid
flowchart TD
Start(["evalVariableDeclaration(node)"]) --> Kind{"node.kind"}
Kind --> |var| VarPath["Create var binding in active context"]
Kind --> |let| LetPath["Create let binding in active context"]
Kind --> |const| ConstPath["Create const binding in active context"]
VarPath --> Init["initialized = init !== null"]
LetPath --> Init
ConstPath --> Init
Init --> Record["recordStep(...)"]
Record --> End(["Done"])
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L198)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L200-L221)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L198)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L200-L221)
- [types.ts](file://src/engine/stepper/types.ts#L23-L28)

### Context Switching Mechanisms
- During function calls: The active context switches to the new function context; the call frame stores the context ID for restoration after return.
- During blocks: The active context switches to the block context for evaluation; it is restored afterward.
- Restoration: After function completion or block evaluation, the interpreter restores the previous active context.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Prev as "Previous Context"
participant New as "New Context"
Interp->>Prev : "Save activeContextId"
Interp->>New : "Set activeContextId"
Interp->>Interp : "Evaluate body"
Interp->>Prev : "Restore activeContextId"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L293-L319)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)

### Identifier Resolution Through the Context Chain
- The interpreter starts at the active context and traverses parent contexts until it finds the identifier or exhausts the chain.
- Built-ins are checked last; if still not found, the interpreter returns undefined.

```mermaid
sequenceDiagram
participant Interp as "Interpreter.ts"
participant Ctx as "ExecutionContext"
Interp->>Ctx : "Start at active context"
loop While ctxId exists
Interp->>Ctx : "Check ctx.variables.has(name)"
alt Found
Interp-->>Interp : "Return value"
else Not found
Interp->>Ctx : "ctxId = ctx.parentId"
end
end
Interp-->>Interp : "Check built-ins"
Interp-->>Interp : "Return undefined if not found"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L405)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L405)

### Variable Hoisting Simulation
- Declarations are recorded immediately upon encountering VariableDeclaration nodes, simulating hoisting by making variables available in their respective scopes from the start of the scope.
- Assignments occur at the point of evaluation; uninitialized const bindings are represented as initialized=false until assigned.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L180-L198)
- [types.ts](file://src/engine/stepper/types.ts#L23-L28)

### Context Cleanup During Function Returns
- Upon return, the interpreter pops the call frame and restores the previous active context.
- The function context remains in memory to support closures; it is not deleted when the function returns.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L874-L884)

### Examples and Use Cases
- Nested Scopes: Inner blocks and functions create child contexts; lookups traverse upward.
- Closures: Functions capture their declaring context via closureContextId; variables remain accessible even after the declaring function returns.
- Event Loop Integration: The interpreter records steps that include execution contexts and call stacks, enabling visualization of how scopes change during asynchronous callbacks.

**Section sources**
- [codeExamples.ts](file://src/utils/codeExamples.ts#L103-L117)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L821-L884)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L70-L98)

## Dependency Analysis
The interpreter depends on:
- AST produced by the parser.
- Types for context, variable info, call frames, and step state.
- Visualization components that consume step snapshots to render contexts and call stacks.

```mermaid
graph LR
Parser["AcornParser.ts"] --> Interp["Interpreter.ts"]
Types["types.ts"] --> Interp
Interp --> Store["visualizerStore.ts"]
Store --> ExecVis["ExecutionContext.tsx"]
Store --> CallVis["CallStack.tsx"]
```

**Diagram sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)

**Section sources**
- [AcornParser.ts](file://src/engine/parser/AcornParser.ts#L1-L42)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L1143)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [ExecutionContext.tsx](file://src/components/visualizer/ExecutionContext.tsx#L1-L96)
- [CallStack.tsx](file://src/components/visualizer/CallStack.tsx#L1-L81)

## Performance Considerations
- Context traversal: Lookup complexity is proportional to the depth of the context chain; keep function nesting reasonable for readability.
- Variable maps: Using Map for variables ensures efficient insertions and lookups; avoid excessive re-declarations in hot loops.
- Step recording: Recording full context snapshots at each step increases memory usage; consider limiting step count or sampling for very large programs.

## Troubleshooting Guide
- Reference errors: If an identifier is not found, verify it is declared in an ancestor context or check built-in availability.
- Const mutation errors: Attempting to assign to a const variable throws an error; ensure const bindings are not reassigned.
- Unexpected undefined: If a variable appears undefined, confirm whether it was initialized at declaration time and that the lookup starts from the correct active context.
- Closure confusion: Remember that closures capture the declaring context, not the current context at call time.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L416-L423)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L381-L405)

## Conclusion
The interpreter implements a robust execution context model with explicit global, function, and block contexts. Variable scoping follows a strict parent-chain lookup, with var, let, and const behaviors clearly distinguished. Function calls create fresh contexts linked to their declaring closures, enabling closures to capture lexical environments. The visualization pipeline captures and renders these contexts and call frames, making it straightforward to observe how scopes evolve during execution, including during asynchronous callbacks and promise chains.