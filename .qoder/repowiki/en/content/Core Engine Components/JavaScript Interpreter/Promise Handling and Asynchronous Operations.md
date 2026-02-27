# Promise Handling and Asynchronous Operations

<cite>
**Referenced Files in This Document**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts)
- [types.ts](file://src/engine/stepper/types.ts)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx)
- [codeExamples.ts](file://src/utils/codeExamples.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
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
This document explains how the JavaScript interpreter in this project handles promises and asynchronous operations. It focuses on the TrackedPromise model, promise state transitions (pending, fulfilled, rejected), callback registration for then/catch/finally, microtask queue integration, and the event loop behavior. It also covers how resolved or rejected promises trigger callback execution and how microtasks are prioritized over macrotasks.

## Project Structure
The promise handling logic is implemented in the interpreter, with supporting types and visualization components that render the event loop and microtask queue.

```mermaid
graph TB
subgraph "Engine"
A["Interpreter.ts<br/>Promise handling, event loop"]
B["types.ts<br/>StepState, Microtask, Task, EventLoopPhase"]
end
subgraph "Visualization"
C["EventLoop.tsx<br/>Event loop phase visualization"]
D["MicrotaskQueue.tsx<br/>Microtask queue visualization"]
E["visualizerStore.ts<br/>State selectors for queues and phase"]
end
subgraph "Examples"
F["codeExamples.ts<br/>Promise examples"]
end
A --> B
C --> E
D --> E
F --> A
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L131)
- [types.ts](file://src/engine/stepper/types.ts#L49-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L40-L101)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L31-L131)
- [types.ts](file://src/engine/stepper/types.ts#L49-L67)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L152-L201)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L40-L101)

## Core Components
- TrackedPromise: A runtime model representing a promise with state, value, and callback lists for then, catch, and finally.
- Microtask: A unit representing a queued callback tied to a promise, with type and label metadata.
- EventLoopPhase: Tracks the current phase of the event loop (idle, runningMicrotask, runningTask, checkingWebAPIs).
- Step recording: Each operation records a StepState snapshot for visualization and debugging.

Key implementation locations:
- TrackedPromise definition and queues: [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L21-L29)
- Microtask type: [types.ts](file://src/engine/stepper/types.ts#L49-L56)
- Event loop phases: [types.ts](file://src/engine/stepper/types.ts#L58-L67)
- Step recording: [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L21-L29)
- [types.ts](file://src/engine/stepper/types.ts#L49-L67)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)

## Architecture Overview
The interpreter simulates the JavaScript event loop with two queues:
- Microtask queue: Executes immediately after the current task completes, before control returns to the browser’s event loop.
- Task queue: Macrotasks such as timers and I/O callbacks.

```mermaid
sequenceDiagram
participant Exec as "Interpreter"
participant EL as "Event Loop"
participant MT as "Microtask Queue"
participant TQ as "Task Queue"
Exec->>EL : "processEventLoop()"
EL->>MT : "while (microtasks > 0)"
MT-->>EL : "dequeue microtask"
EL->>Exec : "execute microtask callback"
EL->>EL : "checkWebAPIs()"
EL->>TQ : "move completed timers"
EL->>TQ : "runTask()"
EL->>EL : "idle"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [types.ts](file://src/engine/stepper/types.ts#L58-L67)

## Detailed Component Analysis

### TrackedPromise Model
TrackedPromise captures the essential state of a promise during simulation:
- state: pending, fulfilled, or rejected
- value: the resolved or rejected value
- thenCallbacks, catchCallbacks, finallyCallbacks: arrays of callback descriptors with unique ids

```mermaid
classDiagram
class TrackedPromise {
+string id
+"pending"|"fulfilled"|"rejected" state
+any value
+Callback[] thenCallbacks
+Callback[] catchCallbacks
+Callback[] finallyCallbacks
}
class Callback {
+string id
+RuntimeValue callback
}
TrackedPromise --> Callback : "holds lists of"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L21-L29)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L21-L29)

### Promise Instance Methods: then(), catch(), finally()
Behavior summary:
- then(onFulfilled?): Registers the callback; if the promise is already fulfilled, enqueues a microtask; returns a new pending promise for chaining.
- catch(onRejected?): Registers the callback; if the promise is already rejected, enqueues a microtask; returns the same promise.
- finally(onFinally?): Registers the callback; if the promise is already settled (fulfilled or rejected), enqueues a microtask; returns the same promise.

```mermaid
flowchart TD
Start(["then/catch/finally called"]) --> CheckMethod{"Method?"}
CheckMethod --> |then| RegisterThen["Add callback to thenCallbacks"]
CheckMethod --> |catch| RegisterCatch["Add callback to catchCallbacks"]
CheckMethod --> |finally| RegisterFinally["Add callback to finallyCallbacks"]
RegisterThen --> StateCheck{"Promise state?"}
StateCheck --> |fulfilled| EnqueueThen["Enqueue microtask 'then'"]
StateCheck --> |pending| DoneThen["No enqueue"]
EnqueueThen --> NewPromise["Create new pending promise"]
DoneThen --> NewPromise
NewPromise --> ReturnNew["Return new promise for chaining"]
RegisterCatch --> StateCheck2{"Promise state?"}
StateCheck2 --> |rejected| EnqueueCatch["Enqueue microtask 'catch'"]
StateCheck2 --> |pending| DoneCatch["No enqueue"]
EnqueueCatch --> ReturnOld["Return original promise"]
RegisterFinally --> StateCheck3{"Promise state?"}
StateCheck3 --> |settled| EnqueueFinally["Enqueue microtask 'finally'"]
StateCheck3 --> |pending| DoneFinally["No enqueue"]
EnqueueFinally --> ReturnOld
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L679-L765)

### Promise Resolution and Rejection
When a promise created via new Promise() resolves or rejects:
- The promise’s state transitions to fulfilled or rejected.
- All registered callbacks are enqueued as microtasks.
- The executor runs synchronously; resolve/reject are captured and invoked during execution.

```mermaid
sequenceDiagram
participant Exec as "Interpreter"
participant P as "TrackedPromise"
participant MT as "Microtask Queue"
Exec->>P : "resolve(value)"
P->>P : "state = 'fulfilled'"
P->>MT : "enqueue all 'then' microtasks"
Exec->>P : "reject(reason)"
P->>P : "state = 'rejected'"
P->>MT : "enqueue all 'catch' microtasks"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L933-L1053)

### Promise Static Methods: Promise.resolve() and Promise.reject()
- Promise.resolve(value): Creates a fulfilled TrackedPromise and stores it in the registry.
- Promise.reject(reason): Creates a rejected TrackedPromise and stores it in the registry.

```mermaid
flowchart TD
A["Promise.resolve(value)"] --> B["Create TrackedPromise<br/>state='fulfilled'"]
B --> C["Store in promises registry"]
C --> D["Return wrapper with __promiseId"]
E["Promise.reject(reason)"] --> F["Create TrackedPromise<br/>state='rejected'"]
F --> G["Store in promises registry"]
G --> H["Return wrapper with __promiseId"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L643-L677)

### Event Loop Integration and Microtask Priority
The interpreter’s event loop:
- Processes microtasks first (highest priority) until the microtask queue is empty.
- Checks Web APIs and moves completed timers to the task queue.
- Runs one task from the task queue per iteration.
- Continues until all queues are empty.

```mermaid
stateDiagram-v2
[*] --> idle
idle --> runningMicrotask : "microtaskQueue.length > 0"
runningMicrotask --> idle : "microtasks processed"
idle --> checkingWebAPIs : "scheduledTimers exist"
checkingWebAPIs --> runningTask : "taskQueue.length > 0"
runningTask --> idle : "task executed"
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [types.ts](file://src/engine/stepper/types.ts#L58-L67)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)
- [types.ts](file://src/engine/stepper/types.ts#L58-L67)

### Visualization and Examples
- MicrotaskQueue component highlights microtasks and indicates their higher priority.
- EventLoop component shows the current phase of the event loop.
- Example code demonstrates promise creation, chaining, and the order of microtasks vs macrotasks.

```mermaid
graph TB
A["MicrotaskQueue.tsx"] --> B["visualizerStore.ts<br/>useMicrotaskQueue()"]
C["EventLoop.tsx"] --> D["visualizerStore.ts<br/>useEventLoopPhase()"]
E["codeExamples.ts<br/>promises/promiseChain/eventLoop"] --> F["Interpreter.ts<br/>execute()"]
```

**Diagram sources**
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L182-L190)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L40-L101)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

**Section sources**
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L182-L190)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L40-L101)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L137-L153)

## Dependency Analysis
The interpreter orchestrates promise handling and event loop execution, while visualization components consume the step snapshots produced by the interpreter.

```mermaid
graph LR
IE["Interpreter.ts"] --> ST["types.ts"]
IE --> EX["codeExamples.ts"]
IE --> VS["visualizerStore.ts"]
VS --> EL["EventLoop.tsx"]
VS --> MQ["MicrotaskQueue.tsx"]
```

**Diagram sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L131)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [codeExamples.ts](file://src/utils/codeExamples.ts#L1-L154)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EventLoop.tsx](file://src/components/visualizer/EventLoop.tsx#L1-L146)
- [MicrotaskQueue.tsx](file://src/components/visualizer/MicrotaskQueue.tsx#L1-L68)

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1-L131)
- [types.ts](file://src/engine/stepper/types.ts#L1-L175)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Performance Considerations
- Limit step count to prevent infinite loops or excessive computation during long microtask chains.
- Keep microtasks lightweight; heavy microtasks can starve the event loop.
- Prefer batching related microtasks to reduce queue churn.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and diagnostics:
- Excessive steps: The interpreter throws an error when the step limit is exceeded, indicating potential infinite loops or very deep chains.
- Missing callbacks: Verify that then/catch/finally callbacks are registered on the correct promise id and that the promise state matches expectations.
- Event loop stalls: Ensure scheduled timers are being moved to the task queue and that the event loop continues iterating.

**Section sources**
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L106-L131)
- [Interpreter.ts](file://src/engine/interpreter/Interpreter.ts#L1084-L1141)

## Conclusion
The interpreter models JavaScript promises and the event loop faithfully:
- TrackedPromise encapsulates state and callback lists.
- then/catch/finally register callbacks and enqueue microtasks when appropriate.
- The event loop prioritizes microtasks over tasks, reflecting real-world behavior.
- Visualization components help users understand the execution order and timing of asynchronous operations.