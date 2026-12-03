# Conduit Frontend Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Conduit DAG workflow engine into a professional, production-ready visual AI workflow orchestrator with a cohesive design system, light/dark theme support, improved UX for both developers and non-technical users, and fixed bugs.

**Architecture:** 
- Incremental refactor of existing Next.js 15 + React Flow + Zustand + Tailwind CSS v4 codebase
- Introduce a design system with CSS variables for theming (light/dark)
- Restructure layout: add persistent sidebar with node palette, collapsible panels, improved canvas controls
- Redesign node components with better visual hierarchy, inline editing, and accessibility
- Add proper loading states, error boundaries, and toast notifications
- Ensure responsive design and keyboard accessibility throughout

**Tech Stack:** Next.js 15 (App Router), React 19, @xyflow/react, Zustand, Tailwind CSS v4, lucide-react, TypeScript

**Spec:** Based on brainstorming session: mixed audience (devs + non-technical), light/dark theme toggle, comprehensive visual + UX overhaul

---

## Global Constraints

- **Theme:** Must support both light and dark modes with system preference detection and manual toggle
- **Design System:** All colors, spacing, typography, shadows, radii defined as CSS custom properties in `:root` and `[data-theme="dark"]`
- **Responsive:** Layout must work from 320px mobile to 1920px+ desktop; canvas fills available space
- **Accessibility:** WCAG AA minimum — keyboard navigation, ARIA labels, focus management, color contrast
- **Performance:** No regression in React Flow render performance; memoize node components properly
- **Backward Compatibility:** Existing workflow store API unchanged; backend API contract unchanged
- **No New Dependencies:** Use only existing deps (lucide-react, @xyflow/react, zustand, tailwindcss)

---

## Review Focus

| Input / Condition | Expected Behavior |
|---|---|
| Theme toggle clicked | Immediate theme switch without flash; persists to localStorage; respects system preference on first visit |
| Mobile viewport (< 768px) | Sidebar collapses to drawer; toolbar stacks; canvas remains usable with touch pan/zoom |
| Keyboard-only navigation | All interactive elements reachable; focus visible; Escape closes modals/drawers; Tab order logical |
| Backend offline | Status footer shows "Offline"; execute button disabled with tooltip; error toast on attempt |
| Long-running execution (> 30s) | Progress indicator shows; user can cancel; no UI freeze; duration telemetry updates live |

---

## File Structure Overview

```
app/
├── layout.tsx                 # Modified: Theme provider, font setup
├── page.tsx                   # Modified: New layout wrapper
├── globals.css                # Replaced: Complete design system
├── providers/
│   └── ThemeProvider.tsx      # New: Theme context + provider
components/
├── ui/                        # New: Base UI component library
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Textarea.tsx
│   ├── Select.tsx
│   ├── Modal.tsx
│   ├── Tooltip.tsx
│   ├── Toast.tsx
│   ├── Toaster.tsx
│   ├── Sidebar.tsx
│   ├── Drawer.tsx
│   ├── ThemeToggle.tsx
│   ├── StatusBadge.tsx
│   └── index.ts
├── layout/
│   ├── AppShell.tsx           # New: Main layout wrapper
│   ├── TopBar.tsx             # Modified: Simplified, uses ui components
│   ├── Sidebar.tsx            # New: Node palette, workflow tree
│   ├── CanvasToolbar.tsx      # New: Canvas controls (zoom, fit, mini-map toggle)
│   └── StatusFooter.tsx       # Modified: Uses ui components
├── canvas/
│   ├── WorkflowCanvas.tsx     # Modified: Cleaner, uses new toolbar
│   ├── MiniMap.tsx            # New: Wrapper with theme-aware styling
│   └── Controls.tsx           # New: Wrapper with theme-aware styling
├── nodes/
│   ├── PromptNode.tsx         # Modified: Better UX, inline edit, accessibility
│   ├── LlmNode.tsx            # Modified: Better model selector, system prompt
│   ├── OutputNode.tsx         # Modified: Copy button, better empty state
│   ├── NodeHeader.tsx         # New: Shared header with status ring
│   ├── NodeHandle.tsx         # New: Styled connection handles
│   └── BaseNode.tsx           # New: Shared node wrapper with selection/focus
├── modals/
│   ├── ApiKeyModal.tsx        # Modified: Uses ui components, better validation
│   ├── NodeSettingsModal.tsx  # New: Advanced node configuration
│   └── ConfirmDialog.tsx      # New: Reusable confirmation
├── workflow/
│   ├── NodePalette.tsx        # New: Draggable node types for sidebar
│   ├── ExecutionProgress.tsx  # New: Live execution progress panel
│   └── ErrorToast.tsx         # New: Toast for execution errors
store/
├── workflowStore.ts           # Modified: Add theme, sidebar state, toasts
└── themeStore.ts              # New: Theme state management
hooks/
├── useTheme.ts                # New: Theme hook
├── useToast.ts                # New: Toast hook
└── useKeyboard.ts             # New: Keyboard shortcuts
types/
└── index.ts                   # New: Shared type definitions
```

---

## Task Definitions

### Task 1: Design System Foundation

**Files:**
- Create: `app/globals.css`
- Create: `app/providers/ThemeProvider.tsx`
- Create: `store/themeStore.ts`
- Create: `hooks/useTheme.ts`
- Create: `types/index.ts`

**Interfaces:**
- Consumes: —
- Produces: `ThemeProvider` (React Context), `useTheme()` hook, `themeStore` (Zustand), CSS custom properties

- [ ] **Step 1: Define design tokens in `app/globals.css`**

```css
/* Color palette, spacing, typography, shadows, radii, transitions as CSS variables */
/* Light theme in :root, dark theme in [data-theme="dark"] */
/* Include: --color-bg, --color-fg, --color-muted, --color-border, --color-primary, --color-secondary, --color-accent, --color-success, --color-warning, --color-danger */
/* Include: --radius-sm, --radius-md, --radius-lg, --radius-xl, --shadow-sm, --shadow-md, --shadow-lg, --shadow-xl */
/* Include: --font-sans, --font-mono, --text-xs, --text-sm, --text-base, --text-lg, --text-xl */
/* Include: --space-1 through --space-8 */
```

- [ ] **Step 2: Create `store/themeStore.ts` with Zustand**

```typescript
interface ThemeState {
  theme: 'light' | 'dark' | 'system';
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
  initialize: () => void;
}
```

- [ ] **Step 3: Create `app/providers/ThemeProvider.tsx`**

```tsx
// Client component that reads themeStore, applies data-theme to <html>, handles system preference listener
// Provides ThemeContext for useTheme() hook
```

- [ ] **Step 4: Create `hooks/useTheme.ts`**

```typescript
// Returns { theme, resolvedTheme, setTheme, toggleTheme } from context
```

- [ ] **Step 5: Create `types/index.ts` with shared types**

```typescript
// NodeStatus, WorkflowNodeData types, Theme type, Toast type, etc.
```

- [ ] **Step 6: Update `app/layout.tsx` to wrap with ThemeProvider**

```tsx
// Import ThemeProvider, wrap children, add className for fonts
```

- [ ] **Step 7: Verify theme switching works**

Run: `npm run dev` → Open browser → Click theme toggle (to be added in Task 3) → Verify no flash, persists on reload

---

### Task 2: Base UI Component Library

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/Input.tsx`
- Create: `components/ui/Textarea.tsx`
- Create: `components/ui/Select.tsx`
- Create: `components/ui/Modal.tsx`
- Create: `components/ui/Tooltip.tsx`
- Create: `components/ui/Toast.tsx`
- Create: `components/ui/Toaster.tsx`
- Create: `components/ui/Sidebar.tsx`
- Create: `components/ui/Drawer.tsx`
- Create: `components/ui/ThemeToggle.tsx`
- Create: `components/ui/StatusBadge.tsx`
- Create: `components/ui/index.ts`
- Create: `hooks/useToast.ts`

**Interfaces:**
- Consumes: Design tokens from Task 1 (CSS variables)
- Produces: Reusable UI components with consistent API

- [ ] **Step 1: Create `components/ui/Button.tsx`**

```tsx
// Variants: primary, secondary, ghost, danger, outline
// Sizes: sm, md, lg
// States: loading, disabled
// Props: onClick, children, variant, size, disabled, loading, leftIcon, rightIcon, fullWidth
```

- [ ] **Step 2: Create `components/ui/Input.tsx` and `Textarea.tsx`**

```tsx
// Shared base: label, error, helperText, leftIcon, rightIcon
// Input: type, placeholder, value, onChange
// Textarea: rows, resize
```

- [ ] **Step 3: Create `components/ui/Select.tsx`**

```tsx
// Native select wrapper with custom styling
// Props: options (value, label)[], value, onChange, placeholder, error
```

- [ ] **Step 4: Create `components/ui/Modal.tsx`**

```tsx
// Portal-based, focus trap, Escape to close, click overlay to close
// Props: isOpen, onClose, title, description, children, size (sm, md, lg, xl)
```

- [ ] **Step 5: Create `components/ui/Tooltip.tsx`**

```tsx
// Hover/focus trigger, portal, position auto-flip
// Props: content, children, side (top, bottom, left, right), delay
```

- [ ] **Step 6: Create `components/ui/Toast.tsx` and `Toaster.tsx`**

```tsx
// Toast: type (success, error, warning, info), message, action?, onClose
// Toaster: portal, stack management, auto-dismiss (5s default)
// useToast hook: toast({ type, message, action })
```

- [ ] **Step 7: Create `components/ui/Sidebar.tsx` and `Drawer.tsx`**

```tsx
// Sidebar: collapsible, persistent on desktop, drawer on mobile
// Props: isOpen, onClose, children, width, collapsible
// Drawer: mobile-only, swipe to close, backdrop
```

- [ ] **Step 8: Create `components/ui/ThemeToggle.tsx`**

```tsx
// Icon button: sun/moon/system icons, cycles through 3 states
// Uses useTheme hook
```

- [ ] **Step 9: Create `components/ui/StatusBadge.tsx`**

```tsx
// Variants: idle, running, completed, error
// Shows dot + label, optional duration
```

- [ ] **Step 10: Create `hooks/useToast.ts`**

```typescript
// Returns toast function, uses Toaster context
```

- [ ] **Step 11: Export all from `components/ui/index.ts`**

- [ ] **Step 12: Visual verification**

Run: `npm run dev` → Check each component in isolation (create test page if needed)

---

### Task 3: Main Layout Restructure (AppShell)

**Files:**
- Create: `components/layout/AppShell.tsx`
- Create: `components/layout/Sidebar.tsx`
- Create: `components/layout/TopBar.tsx` (replace existing)
- Create: `components/layout/CanvasToolbar.tsx`
- Modify: `components/StatusFooter.tsx`
- Modify: `app/page.tsx`
- Modify: `store/workflowStore.ts` (add sidebar state)

**Interfaces:**
- Consumes: UI components from Task 2, theme from Task 1
- Produces: Complete app layout with sidebar, top bar, canvas area, footer

- [ ] **Step 1: Add sidebar state to `store/workflowStore.ts`**

```typescript
// Add: sidebarOpen: boolean, setSidebarOpen: (open: boolean) => void
// Add: sidebarCollapsed: boolean, setSidebarCollapsed: (collapsed: boolean) => void
```

- [ ] **Step 2: Create `components/layout/AppShell.tsx`**

```tsx
// Main layout: Sidebar (left) + Main (flex-1) + StatusFooter (fixed bottom)
// Main contains: TopBar (sticky top) + CanvasArea (flex-1) + CanvasToolbar (sticky bottom-right)
// Responsive: Sidebar -> Drawer on mobile (< lg)
// Uses ThemeProvider context for theme toggle in TopBar
```

- [ ] **Step 3: Create `components/layout/Sidebar.tsx`**

```tsx
// Two tabs: "Nodes" (NodePalette) and "Workflow" (node tree)
// Collapsible to icon-only mode
// Uses Sidebar UI component
```

- [ ] **Step 4: Create `components/layout/TopBar.tsx` (new version)**

```tsx
// Left: Brand + theme toggle
// Center: Workflow title (editable), save/export buttons
// Right: Execute button, connection status indicator
// Uses Button, ThemeToggle, Tooltip from UI library
```

- [ ] **Step 5: Create `components/layout/CanvasToolbar.tsx`**

```tsx
// Floating toolbar on canvas (bottom-right)
// Zoom in/out, fit view, mini-map toggle, grid toggle, snap-to-grid toggle
// Uses Button, Tooltip from UI library
```

- [ ] **Step 6: Refactor `components/StatusFooter.tsx`**

```tsx
// Use StatusBadge, Button, Tooltip from UI library
// Keep same functionality: health check, latency, links
```

- [ ] **Step 7: Update `app/page.tsx` to use AppShell**

```tsx
// <AppShell><WorkflowCanvas /></AppShell>
```

- [ ] **Step 8: Verify layout works at all breakpoints**

Run: `npm run dev` → Test desktop, tablet, mobile viewports → Verify sidebar drawer, toolbar positioning

---

### Task 4: Node Components Redesign

**Files:**
- Create: `components/nodes/BaseNode.tsx`
- Create: `components/nodes/NodeHeader.tsx`
- Create: `components/nodes/NodeHandle.tsx`
- Modify: `components/nodes/PromptNode.tsx`
- Modify: `components/nodes/LlmNode.tsx`
- Modify: `components/nodes/OutputNode.tsx`

**Interfaces:**
- Consumes: UI components from Task 2, design tokens from Task 1
- Produces: Polished, accessible node components with consistent styling

- [ ] **Step 1: Create `components/nodes/BaseNode.tsx`**

```tsx
// Wrapper providing: selection ring, focus outline, drag handle, delete on Backspace
// Props: children, isSelected, isConnecting, type (for color accent)
// Handles: React Flow node wrapper props (...rest)
```

- [ ] **Step 2: Create `components/nodes/NodeHeader.tsx`**

```tsx
// Shared header: icon (type-specific), label (editable on double-click), type badge, status ring, drag handle
// Props: icon, label, onLabelChange, type, status, duration, onDragStart
```

- [ ] **Step 3: Create `components/nodes/NodeHandle.tsx`**

```tsx
// Styled source/target handles with type-specific colors
// Props: type (source|target), position, nodeType (prompt|llm|output)
// Uses design token colors for each node type
```

- [ ] **Step 4: Redesign `components/nodes/PromptNode.tsx`**

```tsx
// Use BaseNode, NodeHeader, NodeHandle
// Textarea: auto-resize, placeholder, character count
// Add: variable injection button (insert {{variable}}), clear button
// Keyboard: Enter to save, Escape to cancel edit
// Accessibility: proper label, ARIA description
```

- [ ] **Step 5: Redesign `components/nodes/LlmNode.tsx`**

```tsx
// Use BaseNode, NodeHeader, NodeHandle
// Model select: searchable, grouped by provider (Google, Meta, Anthropic, OpenAI)
// System instruction: textarea with auto-resize, character count
// Add: temperature slider (0-2), max tokens input, top-p input (advanced section, collapsible)
// Show model info: context window, pricing tier badge
```

- [ ] **Step 6: Redesign `components/nodes/OutputNode.tsx`**

```tsx
// Use BaseNode, NodeHeader, NodeHandle
// Output display: syntax highlighting (optional), copy button, download button
// Empty state: illustrates expected input with diagram
// Show: token estimate, character count, word count
// Add: "Clear output" button when has content
```

- [ ] **Step 7: Verify all nodes render correctly in canvas**

Run: `npm run dev` → Add each node type → Verify styling, interactions, selection, connections

---

### Task 5: Node Palette & Sidebar Integration

**Files:**
- Create: `components/workflow/NodePalette.tsx`
- Modify: `components/layout/Sidebar.tsx` (integrate NodePalette)
- Modify: `store/workflowStore.ts` (add addNodeAtPosition)

**Interfaces:**
- Consumes: UI components from Task 2, node types from store
- Produces: Draggable node palette in sidebar

- [ ] **Step 1: Add `addNodeAtPosition` to `store/workflowStore.ts`**

```typescript
// addNodeAtPosition: (type: 'promptNode' | 'llmNode' | 'outputNode', position: {x, y}) => void
// Calculates smart position (cascading offset from center)
```

- [ ] **Step 2: Create `components/workflow/NodePalette.tsx`**

```tsx
// Grid of node cards: Prompt, LLM Agent, Output
// Each card: icon, name, description, drag preview
// Drag to canvas: uses React Flow's addNodeOnDrop or custom implementation
// Click to add at center: calls addNodeAtPosition
// Keyboard accessible: Enter/Space to add, arrow keys to navigate
```

- [ ] **Step 3: Integrate into Sidebar tabs**

```tsx
// "Nodes" tab shows NodePalette
// "Workflow" tab shows tree view of current nodes (future: Task 8)
```

- [ ] **Step 4: Verify drag-and-drop and click-to-add**

Run: `npm run dev` → Drag nodes from sidebar to canvas → Click to add at center → Verify positions

---

### Task 6: Execution UX Improvements

**Files:**
- Create: `components/workflow/ExecutionProgress.tsx`
- Create: `components/workflow/ErrorToast.tsx`
- Modify: `components/TopBar.tsx` (execution button states)
- Modify: `components/WorkflowCanvas.tsx` (progress panel integration)
- Modify: `store/workflowStore.ts` (add execution progress state)

**Interfaces:**
- Consumes: UI components from Task 2, store from Task 3/5
- Produces: Live execution progress, better error handling, cancellation

- [ ] **Step 1: Add execution progress state to `store/workflowStore.ts`**

```typescript
// executionProgress: { currentNode: string | null; completed: number; total: number; startTime: number }
// setExecutionProgress, resetExecutionProgress
// isCancelling: boolean, setIsCancelling
```

- [ ] **Step 2: Create `components/workflow/ExecutionProgress.tsx`**

```tsx
// Panel showing: current node running (with spinner), progress bar, elapsed time
// Completed nodes list with duration badges
// Cancel button (calls backend cancel endpoint - future)
// Appears as slide-over panel from right during execution
```

- [ ] **Step 3: Create `components/workflow/ErrorToast.tsx`**

```tsx
// Specialized toast for execution errors
// Shows: error type (cycle, validation, backend, network), message, "Show Details" action
// Auto-dismiss after 10s for non-critical errors
```

- [ ] **Step 4: Update `components/TopBar.tsx` execute button**

```tsx
// States: idle, validating, executing, cancelling, success (brief), error
// Show progress indicator in button during execution
// Disable node-adding buttons during execution
```

- [ ] **Step 5: Integrate progress panel in `components/WorkflowCanvas.tsx`**

```tsx
// Conditionally render ExecutionProgress when isExecuting
// Position: right side, full height, slide-in animation
```

- [ ] **Step 6: Verify execution flow**

Run: `npm run dev` + backend → Execute DAG → Verify progress panel, live node status, completion, errors

---

### Task 7: ApiKeyModal & Settings Polish

**Files:**
- Modify: `components/ApiKeyModal.tsx`
- Create: `components/modals/NodeSettingsModal.tsx`
- Create: `components/modals/ConfirmDialog.tsx`

**Interfaces:**
- Consumes: UI components from Task 2
- Produces: Polished modals with validation, accessibility

- [ ] **Step 1: Refactor `components/ApiKeyModal.tsx`**

```tsx
// Use Modal, Input, Button, StatusBadge from UI library
// Add: validation (format check for gsk_, AIzaSy_)
// Add: test connection button (calls backend /health with key)
// Add: key visibility toggle per field
// Add: "Use deterministic simulation" notice with link to docs
```

- [ ] **Step 2: Create `components/modals/ConfirmDialog.tsx`**

```tsx
// Reusable: title, message, confirmText, cancelText, variant (danger, primary)
// Returns promise on confirm
// Used for: reset workflow, delete node, clear API keys
```

- [ ] **Step 3: Create `components/modals/NodeSettingsModal.tsx`**

```tsx
// Advanced settings for selected node
// PromptNode: variable injection, default values
// LlmNode: temperature, max tokens, top-p, presence penalty, frequency penalty
// OutputNode: output format (text, json, markdown), auto-copy
// Opens on double-click node header or context menu
```

- [ ] **Step 4: Verify modals**

Run: `npm run dev` → Open each modal → Test validation, keyboard nav, focus trap

---

### Task 8: Workflow Tree & Mini-map Enhancements

**Files:**
- Modify: `components/layout/Sidebar.tsx` (add Workflow tab content)
- Modify: `components/canvas/MiniMap.tsx` (new wrapper)
- Modify: `components/canvas/Controls.tsx` (new wrapper)

**Interfaces:**
- Consumes: Store, React Flow instance
- Produces: Workflow overview in sidebar, enhanced mini-map

- [ ] **Step 1: Add workflow tree to Sidebar "Workflow" tab**

```tsx
// Tree view: nodes grouped by type, shows status, click to center on node
// Drag to reorder (visual only, not execution order)
// Context menu: rename, duplicate, delete, settings
```

- [ ] **Step 2: Create `components/canvas/MiniMap.tsx` wrapper**

```tsx
// Wrapper around React Flow MiniMap with theme-aware styling
// Props: nodeColor function, show minimap toggle from CanvasToolbar
```

- [ ] **Step 3: Create `components/canvas/Controls.tsx` wrapper**

```tsx
// Wrapper around React Flow Controls with theme-aware styling
// Show/hide via CanvasToolbar
```

- [ ] **Step 4: Verify**

Run: `npm run dev` → Test mini-map, controls, workflow tree navigation

---

### Task 9: Accessibility & Keyboard Shortcuts

**Files:**
- Create: `hooks/useKeyboard.ts`
- Modify: `components/nodes/*.tsx` (keyboard handlers)
- Modify: `components/layout/TopBar.tsx` (shortcuts)
- Modify: `components/WorkflowCanvas.tsx` (focus management)

**Interfaces:**
- Consumes: —
- Produces: Global keyboard shortcuts, full keyboard navigation

- [ ] **Step 1: Create `hooks/useKeyboard.ts`**

```typescript
// Register global shortcuts:
// - Cmd/Ctrl + Enter: Execute DAG
// - Cmd/Ctrl + S: Save workflow (future)
// - Cmd/Ctrl + Z: Undo (future)
// - Escape: Close modal/drawer, cancel edit
// - Delete/Backspace: Delete selected nodes
// - Cmd/Ctrl + D: Duplicate selected nodes
// - Arrow keys: Navigate between nodes (when canvas focused)
```

- [ ] **Step 2: Add keyboard support to nodes**

```tsx
// Double-click header to edit label
// Enter to save, Escape to cancel
// Arrow keys to move focus between inputs
// Tab to navigate handles
```

- [ ] **Step 3: Add focus management to canvas**

```tsx
// On node select: announce to screen reader
// On execution start: focus progress panel
// On error: focus error toast
```

- [ ] **Step 4: Run accessibility audit**

Run: `npm run dev` → Use axe DevTools or Lighthouse → Fix violations

---

### Task 10: Responsive Design & Polish

**Files:**
- Modify: `app/globals.css` (add responsive utilities)
- Modify: `components/layout/AppShell.tsx` (breakpoints)
- Modify: `components/layout/Sidebar.tsx` (drawer behavior)
- Modify: `components/nodes/*.tsx` (touch-friendly sizing)

**Interfaces:**
- Consumes: —
- Produces: Fully responsive layout

- [ ] **Step 1: Define breakpoints in CSS**

```css
/* --breakpoint-sm: 640px, --breakpoint-md: 768px, --breakpoint-lg: 1024px, --breakpoint-xl: 1280px */
/* Container queries for node components */
```

- [ ] **Step 2: Mobile sidebar drawer**

```tsx
// < lg: Sidebar becomes Drawer (from Task 2)
// Hamburger menu in TopBar opens drawer
// Swipe from left edge opens drawer
// Close on backdrop click, Escape, resize to desktop
```

- [ ] **Step 3: Mobile toolbar stacking**

```tsx
// TopBar: brand + theme toggle on left, execute on right (stacked on very small)
// CanvasToolbar: always visible, simplified (zoom, fit only)
```

- [ ] **Step 4: Touch-friendly nodes**

```tsx
// Minimum 44x44 touch targets
// Larger handles on touch devices
// Pan/zoom works with touch
```

- [ ] **Step 5: Test across viewports**

Run: `npm run dev` → Chrome DevTools device toolbar → Test 320px, 375px, 768px, 1024px, 1440px

---

### Task 11: Bug Fixes & Edge Cases

**Files:**
- Modify: `components/TopBar.tsx` (error handling)
- Modify: `components/WorkflowCanvas.tsx` (edge cases)
- Modify: `store/workflowStore.ts` (state consistency)
- Modify: `backend/main.py` (if needed for CORS/errors)

**Interfaces:**
- Consumes: —
- Produces: Fixed bugs, robust edge case handling

- [ ] **Step 1: Fix error banner positioning**

```tsx
// Current: absolute positioned, can overlap canvas
// Fix: Use portal to render in fixed position, or integrate into TopBar area
// Ensure multiple errors stack properly
```

- [ ] **Step 2: Fix node deletion during execution**

```tsx
// Prevent deletion when isExecuting = true
// Disable delete key, context menu delete during execution
```

- [ ] **Step 3: Fix mini-map/node-color function memoization**

```tsx
// nodeColor callback in WorkflowCanvas recreated on every render
// Move to useCallback with proper deps or module-level constant
```

- [ ] **Step 4: Fix API key modal sync race condition**

```tsx
// useEffect in TopBar and ApiKeyModal both read localStorage
// Centralize in themeStore or workflowStore with single source of truth
```

- [ ] **Step 5: Fix edge animation performance**

```tsx
// Animated edges cause re-renders on all nodes
// Ensure setEdgesAnimated only updates edge style, not node data
// Use React Flow's built-in animated prop correctly
```

- [ ] **Step 6: Add error boundary**

```tsx
// Wrap WorkflowCanvas in ErrorBoundary
// Show friendly error UI with "Report Issue" and "Reset" buttons
```

- [ ] **Step 7: Verify all fixes**

Run: `npm run dev` + backend → Test each edge case → Verify no console errors

---

### Task 12: Final Polish & Documentation

**Files:**
- Modify: `README.md` (update with new features)
- Create: `docs/design-system.md` (document design tokens)
- Modify: `package.json` (add scripts if needed)

**Interfaces:**
- Consumes: All previous tasks
- Produces: Production-ready codebase with documentation

- [ ] **Step 1: Visual regression check**

```bash
# Compare before/after screenshots at key breakpoints
# Verify color contrast ratios (WCAG AA)
# Verify animation smoothness (60fps)
```

- [ ] **Step 2: Update `README.md`**

```markdown
# Document: theme toggle, keyboard shortcuts, node palette, execution progress
# Add screenshots for light/dark modes
```

- [ ] **Step 3: Create `docs/design-system.md`**

```markdown
# Document all CSS variables, component APIs, usage examples
# Color palette with contrast ratios
# Spacing, typography, shadows reference
```

- [ ] **Step 4: Run full test suite**

```bash
npm run lint
npm run typecheck
npm run build
# If tests exist: npm test
```

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: comprehensive frontend redesign with design system, light/dark theme, improved UX"
```

---

## Execution Recommendation

**Recommendation: Subagent-driven development**

This plan has 12 tasks with clear interfaces between them. The design system (Task 1) and UI library (Task 2) are foundational — later tasks depend on their exact APIs. Subagent-driven ensures each task is independently reviewed before the next begins, catching interface mismatches early. The plan is substantial (~2000 lines of new/modified code across ~40 files), making independent review valuable.

**Estimated effort:** 2-3 days for full implementation with review cycles.