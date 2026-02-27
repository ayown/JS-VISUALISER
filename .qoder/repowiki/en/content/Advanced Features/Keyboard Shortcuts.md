# Keyboard Shortcuts

<cite>
**Referenced Files in This Document**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts)
- [visualizerStore.ts](file://src/store/visualizerStore.ts)
- [App.tsx](file://src/App.tsx)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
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
8. [Accessibility Features](#accessibility-features)
9. [Customization Options](#customization-options)
10. [Best Practices](#best-practices)
11. [Troubleshooting Guide](#troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive documentation for the keyboard shortcut system in the JavaScript Visualizer application. It explains all available keyboard shortcuts, their implementation using React hooks and event handling, and how they interact with the visualizer store. The documentation also covers accessibility features, input field detection to prevent conflicts, customization options, best practices for keyboard navigation, and integration with screen readers.

## Project Structure
The keyboard shortcut system is implemented as a reusable React hook that integrates with the central visualizer store. The main application enables the hook globally, while the editor controls provide complementary UI affordances that reflect the same keyboard behaviors.

```mermaid
graph TB
subgraph "Application Layer"
App["App.tsx<br/>Enables keyboard shortcuts"]
EditorControls["EditorControls.tsx<br/>UI controls and tooltips"]
VisualizerLayout["VisualizerLayout.tsx<br/>Main visualization area"]
end
subgraph "Hook Layer"
Hook["useKeyboardShortcuts.ts<br/>Event handler and logic"]
end
subgraph "State Layer"
Store["visualizerStore.ts<br/>Zustand store with actions"]
end
App --> Hook
EditorControls --> Store
VisualizerLayout --> Store
Hook --> Store
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)
- [VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

## Core Components
The keyboard shortcut system consists of three primary components:

### Keyboard Shortcut Hook
The `useKeyboardShortcuts` hook manages global keyboard events and delegates actions to the visualizer store. It implements input field detection to prevent conflicts and provides context-aware behavior based on the current execution state.

### Visualizer Store
The Zustand store maintains execution state and exposes action methods that the keyboard shortcuts invoke. These actions control stepping, running, and resetting of the visualization.

### Editor Controls
The editor controls component provides visual equivalents of the keyboard shortcuts, including tooltips that communicate the associated key bindings to users.

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

## Architecture Overview
The keyboard shortcut system follows a unidirectional data flow pattern where keyboard events trigger store actions, which update the application state and cause UI re-renders.

```mermaid
sequenceDiagram
participant User as "User"
participant Window as "Window"
participant Hook as "useKeyboardShortcuts"
participant Store as "visualizerStore"
participant UI as "EditorControls"
User->>Window : Press key
Window->>Hook : keydown event
Hook->>Hook : Check input field detection
alt Valid shortcut
Hook->>Store : Dispatch action (runCode/nextStep/prevStep/reset)
Store->>Store : Update state
Store-->>UI : Subscribe updates
UI-->>User : Visual feedback
else Invalid target
Hook-->>Window : No action
end
```

**Diagram sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L7-L43)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L145)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L77-L139)

## Detailed Component Analysis

### Keyboard Shortcut Implementation
The implementation uses React's useEffect and useCallback hooks to manage event listeners efficiently. The event handler performs input field detection to avoid intercepting user input in text areas or input fields.

```mermaid
flowchart TD
Start([Keydown Event]) --> TargetCheck["Check target element"]
TargetCheck --> IsInput{"Is input/textarea?"}
IsInput --> |Yes| Ignore["Ignore event"]
IsInput --> |No| Switch["Switch by key"]
Switch --> ArrowRight["ArrowRight"]
Switch --> ArrowLeft["ArrowLeft"]
Switch --> Enter["Enter + Ctrl/Meta"]
Switch --> Escape["Escape"]
ArrowRight --> RunningCheckR{"isRunning?"}
ArrowLeft --> RunningCheckL{"isRunning?"}
Enter --> CtrlCheck{"Ctrl/Meta pressed?"}
Escape --> RunningCheckE{"isRunning?"}
RunningCheckR --> |Yes| PreventR["preventDefault()"]
RunningCheckL --> |Yes| PreventL["preventDefault()"]
RunningCheckE --> |Yes| PreventE["preventDefault()"]
CtrlCheck --> |Yes| PreventC["preventDefault()"]
PreventR --> NextStep["nextStep()"]
PreventL --> PrevStep["prevStep()"]
PreventE --> Reset["reset()"]
PreventC --> RunOrReset{"isRunning?"}
RunOrReset --> |Yes| Reset2["reset()"]
RunOrReset --> |No| Run["runCode()"]
NextStep --> End([Complete])
PrevStep --> End
Reset --> End
Reset2 --> End
Run --> End
Ignore --> End
```

**Diagram sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L7-L43)

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)

### Store Actions and State Management
The visualizer store provides four primary actions that correspond to keyboard shortcuts: `nextStep`, `prevStep`, `runCode`, and `reset`. These actions manage the execution state and trigger UI updates.

```mermaid
classDiagram
class VisualizerState {
+boolean isRunning
+StepState[] steps
+number currentStep
+string|null error
+ConsoleOutput[] consoleOutput
+boolean autoPlay
+number playSpeed
+runCode() void
+nextStep() void
+prevStep() void
+goToStep(step : number) void
+reset() void
+setAutoPlay(autoPlay : boolean) void
+setPlaySpeed(speed : number) void
}
class StoreActions {
+runCode() : void
+nextStep() : void
+prevStep() : void
+reset() : void
+goToStep(step : number) : void
+setAutoPlay(autoPlay : boolean) : void
+setPlaySpeed(speed : number) : void
}
VisualizerState --> StoreActions : "implements"
```

**Diagram sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L6-L32)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L56-L150)

**Section sources**
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

### UI Integration and Visual Feedback
The editor controls component mirrors the keyboard shortcut functionality with visual buttons and tooltips that communicate the associated key bindings. This dual approach ensures discoverability for both keyboard and mouse users.

**Section sources**
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L77-L139)

## Dependency Analysis
The keyboard shortcut system has minimal external dependencies and maintains clean separation of concerns through its modular design.

```mermaid
graph LR
subgraph "External Dependencies"
React["React"]
Zustand["Zustand"]
end
subgraph "Internal Dependencies"
App["App.tsx"]
Hook["useKeyboardShortcuts.ts"]
Store["visualizerStore.ts"]
Controls["EditorControls.tsx"]
end
React --> App
Zustand --> Store
App --> Hook
Hook --> Store
Controls --> Store
Hook -.-> Controls
```

**Diagram sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

**Section sources**
- [App.tsx](file://src/App.tsx#L1-L60)
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L1-L50)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L1-L143)

## Performance Considerations
The keyboard shortcut implementation is optimized for performance through several mechanisms:

- **Event listener cleanup**: The hook properly removes event listeners on component unmount
- **Memoized handlers**: useCallback prevents unnecessary re-renders of dependent components
- **Conditional execution**: Input field detection avoids processing events when not applicable
- **Minimal state updates**: Only relevant store actions are triggered by keyboard events

## Accessibility Features
The application implements several accessibility features to support keyboard navigation and assistive technologies:

### Input Field Detection
The system automatically detects when users are typing in input fields or text areas and ignores keyboard shortcuts during text input to prevent conflicts.

### Screen Reader Integration
- **Descriptive tooltips**: Buttons include title attributes that screen readers announce
- **Semantic markup**: Proper button elements with accessible labels
- **State announcements**: Visual indicators show current execution state

### Keyboard Navigation Support
- **Focus management**: Buttons receive focus and can be activated via keyboard
- **Consistent behavior**: Keyboard shortcuts mirror UI interactions
- **Visual feedback**: Disabled states are clearly indicated

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L8-L11)
- [EditorControls.tsx](file://src/components/editor/EditorControls.tsx#L89-L133)

## Customization Options
The current implementation provides a fixed set of keyboard shortcuts with no built-in customization options. However, the architecture supports potential extensions:

### Current Behavior
- Arrow keys: Step navigation during execution
- Enter + Ctrl/Cmd: Toggle run/reset
- Escape: Reset during execution

### Extension Points
The system could be extended to support:
- Configurable key bindings
- Platform-specific modifier keys
- User preference persistence
- Accessibility mode toggles

## Best Practices
When implementing or extending keyboard shortcuts, follow these best practices:

### Event Handling
- Always check event targets to avoid interfering with text input
- Use preventDefault judiciously to avoid breaking browser defaults
- Clean up event listeners in useEffect return functions

### State Management
- Keep keyboard shortcuts stateless; rely on store state for behavior decisions
- Use memoization to optimize handler functions
- Ensure atomic state updates for complex operations

### User Experience
- Provide clear visual feedback for keyboard actions
- Include tooltips and accessible labels
- Test with real assistive technologies
- Consider platform differences (Windows vs macOS)

### Performance
- Minimize re-renders by using appropriate dependency arrays
- Debounce rapid key sequences if needed
- Avoid heavy computations in event handlers

## Troubleshooting Guide
Common issues and solutions when working with keyboard shortcuts:

### Shortcuts Not Working
- **Cause**: Event listener not attached or removed prematurely
- **Solution**: Verify the hook is called in the application root and not conditionally rendered

### Conflicts with Text Input
- **Cause**: Keyboard shortcuts firing while typing
- **Solution**: Ensure input field detection is working; check that the page is not focused on input elements

### State Synchronization Issues
- **Cause**: UI not reflecting store changes
- **Solution**: Verify store subscriptions are active and state updates are occurring

### Performance Problems
- **Cause**: Excessive re-renders or memory leaks
- **Solution**: Check useEffect dependencies and ensure proper cleanup

**Section sources**
- [useKeyboardShortcuts.ts](file://src/hooks/useKeyboardShortcuts.ts#L45-L48)
- [visualizerStore.ts](file://src/store/visualizerStore.ts#L71-L145)

## Conclusion
The keyboard shortcut system provides an efficient and accessible way to control the JavaScript visualization. Its implementation demonstrates good React patterns with proper event handling, state management, and accessibility considerations. The system successfully bridges keyboard and mouse interactions while maintaining performance and usability standards.