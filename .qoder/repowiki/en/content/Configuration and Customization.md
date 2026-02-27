# Configuration and Customization

<cite>
**Referenced Files in This Document**
- [vite.config.ts](file://vite.config.ts)
- [tsconfig.json](file://tsconfig.json)
- [tailwind.config.js](file://tailwind.config.js)
- [postcss.config.js](file://postcss.config.js)
- [package.json](file://package.json)
- [src/index.css](file://src/index.css)
- [src/main.tsx](file://src/main.tsx)
- [src/App.tsx](file://src/App.tsx)
- [src/components/shared/AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx)
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts)
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx)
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
This document explains how to configure and customize the development environment, build pipeline, styling system, and visualizer appearance. It covers:
- Vite configuration for development and production
- TypeScript strict type checking
- Tailwind CSS setup with a custom dark theme and animations
- PostCSS processing with Tailwind and Autoprefixer
- How to modify colors, animations, component styling, and the visualizer's appearance
- Development workflow, hot reload, and deployment preparation

## Project Structure
The project follows a modern frontend stack with Vite for bundling, TypeScript for type safety, Tailwind CSS for styling, and PostCSS for processing. Key configuration files and styling assets are located at the repository root, while application code resides under src.

```mermaid
graph TB
subgraph "Build & Tooling"
VCFG["vite.config.ts"]
TSCFG["tsconfig.json"]
PCFG["postcss.config.js"]
PKG["package.json"]
end
subgraph "Styling"
TWC["tailwind.config.js"]
CSS["src/index.css"]
end
subgraph "Runtime"
MAIN["src/main.tsx"]
APP["src/App.tsx"]
STORE["src/store/visualizerStore.ts"]
end
VCFG --> MAIN
TSCFG --> MAIN
PCFG --> CSS
TWC --> CSS
PKG --> VCFG
PKG --> TSCFG
PKG --> PCFG
MAIN --> APP
APP --> STORE
```

**Diagram sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [src/index.css](file://src/index.css#L1-L60)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

**Section sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [src/index.css](file://src/index.css#L1-L60)
- [src/main.tsx](file://src/main.tsx#L1-L11)
- [src/App.tsx](file://src/App.tsx#L1-L60)
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Core Components
- Vite configuration defines the React plugin and serves as the single source of truth for dev/build behavior.
- TypeScript configuration enforces strictness and bundler-mode resolution for fast, accurate builds.
- Tailwind CSS provides a dark theme with custom colors, animations, and keyframes, extending the default design tokens.
- PostCSS applies Tailwind directives and autoprefixing automatically during builds.
- The styling entry point wires Tailwind layers and establishes global dark theme styles and editor overrides.

**Section sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [src/index.css](file://src/index.css#L1-L60)

## Architecture Overview
The build and styling pipeline integrates Vite, TypeScript, Tailwind, and PostCSS. During development, Vite loads the React plugin and enables hot module replacement. Tailwind scans source files for class usage, and PostCSS processes directives and vendor prefixes. Production builds leverage Vite’s bundling and minification.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Vite as "Vite Dev Server"
participant TS as "TypeScript Compiler"
participant PostCSS as "PostCSS Pipeline"
participant Tailwind as "Tailwind CSS"
participant Browser as "Browser"
Dev->>Vite : "npm run dev"
Vite->>TS : "Compile TypeScript modules"
TS-->>Vite : "Compiled JS modules"
Vite->>PostCSS : "Process CSS via PostCSS"
PostCSS->>Tailwind : "Apply Tailwind layers and plugins"
Tailwind-->>PostCSS : "Processed CSS"
PostCSS-->>Vite : "Final CSS bundle"
Vite-->>Browser : "Serve JS + CSS + Hot Reload"
Note over Vite,Browser : "Changes trigger HMR updates"
```

**Diagram sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [src/index.css](file://src/index.css#L1-L60)

## Detailed Component Analysis

### Vite Configuration
- Purpose: Minimal React-focused configuration enabling JSX transform and fast development iteration.
- Plugins: React plugin integrated for component development.
- Extensibility: Add aliases, environment variables, or build plugins as needed.

Customization tips:
- To enable environment-specific behavior, add defineConfig options for mode detection.
- For library-style builds, adjust rollupOptions and outDir in build configuration.

**Section sources**
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [package.json](file://package.json#L6-L11)

### TypeScript Configuration
- Strict type checking: Enabled with comprehensive lint-time checks.
- Module resolution: Bundler mode for accurate tree-shaking and minimal output.
- JSX transform: React JSX runtime for optimal performance.
- Build info caching: Temporary build info file improves incremental builds.

Customization tips:
- To relax certain checks, adjust compilerOptions flags carefully while keeping strict enabled.
- For monorepo setups, include additional source paths and reference projects.

**Section sources**
- [tsconfig.json](file://tsconfig.json#L1-L30)

### Tailwind CSS Setup
- Content scanning: Scans index.html and all TypeScript/JSX/TSX files under src.
- Dark mode: Class-based dark mode strategy for seamless theme switching.
- Custom dark palette: Adds a dedicated dark color group with semantic roles (background, surface, border, accent, text, muted).
- Animations and keyframes: Adds pulse-glow and spin-slow animations with custom keyframes for visual effects.
- Plugins: Empty plugins array; ready for future extensions.

Customization tips:
- To change colors: Modify the dark color group and related semantic tokens.
- To add animations: Extend the animation and keyframes maps.
- To support light mode: Switch darkMode to 'media' or toggle class dynamically.

**Section sources**
- [tailwind.config.js](file://tailwind.config.js#L1-L34)

### PostCSS Processing
- Tailwind integration: Processes Tailwind directives (base, components, utilities).
- Autoprefixer: Adds vendor prefixes for broader browser compatibility.
- Build pipeline: Applied automatically during Vite builds and previews.

Customization tips:
- To add CSSNext features: Install and register PostCSS plugins in postcss.config.js.
- To tune vendor prefixing: Configure Autoprefixer options per target browsers.

**Section sources**
- [postcss.config.js](file://postcss.config.js#L1-L7)

### Styling Entry Point and Global Styles
- Tailwind layers: Base, components, and utilities are included at the root.
- Root typography and rendering: Sets font family, smoothing, and legibility.
- Body and container: Establishes dark theme background and text colors.
- Monaco Editor overrides: Applies consistent dark theme and active line highlighting.
- Scrollbar styling: Customizes track and thumb colors and hover behavior.

Customization tips:
- To adjust fonts: Modify root font-family and line-height.
- To change dark theme intensity: Adjust body background and text colors.
- To refine editor visuals: Update Monaco-specific overrides and highlight colors.

**Section sources**
- [src/index.css](file://src/index.css#L1-L60)

### Application Shell and Theming
- App container: Uses dark theme classes for header, borders, and text.
- Header branding: Gradient accent and typography aligned with dark palette.
- Error banner: Uses red tinted background and muted text for visibility.
- Layout panels: Two-column split with dark-themed borders and backgrounds.

Customization tips:
- To alter layout: Adjust widths and spacing utilities on panel containers.
- To change accents: Replace gradient colors and text classes with new semantic tokens.

**Section sources**
- [src/App.tsx](file://src/App.tsx#L1-L60)

### Animated Card Component
- Motion integration: Uses Framer Motion for entrance and list item transitions.
- Color variants: Supports indigo, cyan, purple, amber, green, rose with border, text, and glow classes.
- Empty state: Provides placeholder messaging for empty content areas.
- Variant styling: Highlight and executing states use dark theme borders and optional pulse animation.

Customization tips:
- To add new colors: Extend the colorClasses map with new keys and associated classes.
- To tweak animations: Adjust motion props and transition durations.
- To change variant behavior: Update variantClasses mapping and related utilities.

**Section sources**
- [src/components/shared/AnimatedCard.tsx](file://src/components/shared/AnimatedCard.tsx#L1-L113)

### Visualizer Layout
- Conditional rendering: Shows onboarding content when not running, otherwise renders the execution visualization grid.
- Motion: Uses Framer Motion for entrance animations on idle state.
- Grid layout: Responsive two-column layout for call stack, execution context, event loop, and web APIs.
- Footer row: Displays microtask and task queues.
- Console output: Dedicated area for runtime console logs.

Customization tips:
- To change layout: Adjust grid classes and spacing utilities.
- To animate transitions: Add or modify motion props for individual components.
- To tailor onboarding: Update copy and visual elements within the idle state block.

**Section sources**
- [src/components/visualizer/VisualizerLayout.tsx](file://src/components/visualizer/VisualizerLayout.tsx#L1-L103)

### Code Editor Styling and Behavior
- Monaco Editor integration: Configured with font family, line numbers, minimap disabled, and custom theme.
- Active line highlighting: Uses a dedicated CSS class applied via editor decorations.
- Runtime interactivity: Disables editing during execution and reveals the current line.

Customization tips:
- To change editor theme: Switch the theme value or override additional Monaco options.
- To refine highlighting: Adjust the active-line highlight class and decoration options.
- To improve readability: Tune font size, tab size, and wrap settings.

**Section sources**
- [src/components/editor/CodeEditor.tsx](file://src/components/editor/CodeEditor.tsx#L1-L80)
- [src/index.css](file://src/index.css#L26-L60)

### Store-Driven Visualizer State
- State shape: Includes code, execution state, steps, console output, and playback controls.
- Execution lifecycle: Parses code, creates an interpreter, executes steps, and manages errors.
- Playback controls: Next, previous, go-to-step, reset, auto-play, and speed adjustments.
- Selectors: Optimized selectors for call stack, execution contexts, web APIs, queues, event loop phase, current line, and highlighted elements.

Customization tips:
- To add new execution metrics: Extend the StepState interface and update the interpreter to populate new fields.
- To change default code: Update the default example string and expected output comments.
- To adjust playback: Modify auto-play defaults and speed ranges.

**Section sources**
- [src/store/visualizerStore.ts](file://src/store/visualizerStore.ts#L1-L201)

## Dependency Analysis
The project relies on Vite for dev/build, TypeScript for type safety, Tailwind for utility-first CSS, and PostCSS for processing. Dependencies are declared in package.json and consumed by the configuration files.

```mermaid
graph LR
PKG["package.json"]
VITE["vite"]
REACTP["@vitejs/plugin-react"]
TSC["typescript"]
TWP["tailwindcss"]
APC["autoprefixer"]
RCT["react / react-dom"]
PKG --> VITE
PKG --> REACTP
PKG --> TSC
PKG --> TWP
PKG --> APC
PKG --> RCT
```

**Diagram sources**
- [package.json](file://package.json#L1-L37)

**Section sources**
- [package.json](file://package.json#L1-L37)

## Performance Considerations
- Use bundler module resolution in TypeScript to reduce bundle size and improve tree-shaking.
- Keep Tailwind content globs scoped to minimize CSS generation overhead.
- Prefer CSS utilities over deeply nested components to maintain small CSS bundles.
- Disable unnecessary editor features (e.g., minimap) to reduce rendering work in the editor.
- Use motion animations sparingly; keep durations short for smooth performance.

## Troubleshooting Guide
Common issues and resolutions:
- Tailwind classes not applying:
  - Verify content paths in Tailwind config include all relevant files.
  - Ensure PostCSS is configured to load Tailwind and Autoprefixer.
- Dark theme inconsistencies:
  - Confirm dark-mode class strategy and that semantic color tokens are used consistently.
- Hot reload not working:
  - Check Vite dev server logs for plugin initialization and module resolution errors.
- TypeScript errors in JSX:
  - Ensure JSX transform and React types are configured correctly in tsconfig.json.
- Editor highlighting not visible:
  - Confirm the active-line highlight class exists and is applied via decorations.

**Section sources**
- [tailwind.config.js](file://tailwind.config.js#L1-L34)
- [postcss.config.js](file://postcss.config.js#L1-L7)
- [vite.config.ts](file://vite.config.ts#L1-L8)
- [tsconfig.json](file://tsconfig.json#L1-L30)
- [src/index.css](file://src/index.css#L26-L60)

## Conclusion
The project is configured for a fast, type-safe, and visually consistent development experience. By leveraging Vite, TypeScript, Tailwind, and PostCSS, customization of colors, animations, and component styling is straightforward. Use the provided configuration files as the authoritative source for changes and extend them to meet evolving design and performance needs.

## Appendices

### Development Workflow Setup
- Start the dev server: Run the development script to launch Vite with hot reload.
- Preview locally: Use the preview script to test production-like builds.
- Linting: Use the lint script to enforce code quality standards.

**Section sources**
- [package.json](file://package.json#L6-L11)

### Deployment Preparation
- Build command: The build script compiles TypeScript and runs Vite to produce optimized assets.
- Output location: Built assets are emitted to the dist directory by default.
- Preview production: Use the preview script to serve the built assets locally.

**Section sources**
- [package.json](file://package.json#L6-L11)
- [vite.config.ts](file://vite.config.ts#L1-L8)