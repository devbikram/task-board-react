# Task Board

A Kanban-style task management application built with React 19 and TypeScript. It simulates a collaborative environment where multiple users work on the same board simultaneously, complete with real-time conflict detection, optimistic updates, and full undo/redo support.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript 5.9 |
| Build | Vite 7 |
| Styling | Tailwind CSS v4 |
| State Management | Zustand 5 |
| Drag and Drop | @dnd-kit (core + sortable) |
| List Virtualization | @tanstack/react-virtual |
| Testing | Vitest 4 + React Testing Library |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint the codebase
npm run lint
```

---

## Project Structure

```
src/
├── components/
│   ├── Board/          # Kanban board, columns, task cards, drag overlay
│   ├── Filters/        # Search, priority, assignee, and sort controls
│   ├── TaskForm/       # Create and edit modal, conflict resolution banner
│   └── UI/             # Shared components — Badge, Modal, Toast, EmptyState, ErrorBoundary
├── constants/          # Centralised string labels, class names, and configuration values
├── hooks/              # Custom React hooks for all stateful behaviors
├── i18n/               # Typed translation keys and English strings
├── lib/                # Simulated async API with configurable latency and failure rate
├── services/           # Static task data (mockTasks.json)
├── store/              # Zustand store, actions, and memoised selectors
├── tests/              # Unit and integration tests
├── types/              # Shared TypeScript interfaces and types
└── utils/              # Pure utility functions (filtering, validation, conflict diffing)
```

---

## Features

### Kanban Board

Three-column board — **To Do**, **In Progress**, and **Done** — displays all tasks grouped by their current status. Each column renders only visible cards using `@tanstack/react-virtual`, keeping the interface performant even with a large number of tasks.

### Drag and Drop

Tasks can be dragged between columns or reordered within the same column using `@dnd-kit`. A ghost card follows the cursor and a drop indicator shows the insertion point. The implementation uses a local preview state so the visual update is immediate, independent of the API call that persists the move.

### Keyboard Accessibility

`@dnd-kit` provides a keyboard sensor so every drag operation can be performed without a pointer device. Modals trap focus correctly, all interactive elements carry ARIA labels, and toast notifications use a live region so screen readers announce them automatically.

### Task CRUD

Tasks can be created, edited, and deleted through a modal dialog. The form validates all required fields inline and shows field-level error messages on blur. The modal is code-split with `React.lazy` and pre-fetched when the user hovers over the create button, so it loads without a visible delay.

### Optimistic Updates

Every mutation — create, update, move, delete — is applied to the UI immediately before the API call completes. If the simulated API returns an error (configured at an 8% failure rate), the change is rolled back automatically and an error toast is shown. A sequence guard prevents out-of-order API responses from overwriting a more recent state.

### Real-time Collaboration Simulation

A background interval fires random edits from eight simulated collaborators at unpredictable intervals. These external changes are applied to the store the same way a WebSocket message would be in a production system. Tasks currently open in the edit modal are flagged as conflicted rather than silently overwritten.

### Conflict Detection and Resolution

When a collaborator edits a task that the current user has open, a conflict banner appears inside the modal. It shows a three-column diff — original value, local draft, and the incoming change — for every affected field. The user can choose to keep their version or accept the external update.

### Undo and Redo

Every write operation pushes a history entry to the store. **Cmd+Z** (or **Ctrl+Z** on Windows/Linux) undoes the last change, and **Cmd+Shift+Z** redoes it. The keyboard handler ignores keypresses inside text inputs and selects so it does not interfere with normal typing. The history is capped at 50 entries and cleared when the page reloads.

### Filtering and Sorting

The filter bar provides a debounced text search across task title, description, and assignee name, a priority dropdown, and an assignee dropdown. Results can be sorted by creation date, priority weight, or title alphabetically. An active-filter count badge shows how many filters are currently applied, and a single button clears them all.

### Dark Mode

A toggle in the header switches between light and dark themes by adding or removing the Tailwind `dark` class on the document root. The preference is saved to `localStorage` and read on first load so the correct theme is applied before the first paint.

### Toast Notifications

Transient feedback messages appear in a fixed container at the bottom of the screen. Every operation — success or failure — produces a toast with an appropriate label. Toasts dismiss automatically after three seconds and can be closed manually.

### Error Boundaries

A board-level error boundary catches render failures in any column without collapsing the entire page. The modal has its own boundary as well. Both provide a retry action that resets the boundary and attempts to recover.

---

## Design Decisions

| Decision | Rationale |
|---|---|
| **Zustand** over Context | Selector-based subscriptions, no provider wrapping, minimal boilerplate |
| **@dnd-kit** over react-beautiful-dnd | Actively maintained, first-class keyboard and accessibility support, composable architecture |
| **Local preview state for drag** | Decouples visual feedback from API latency; cards move instantly without waiting for a store update |
| **Optimistic mutation pattern** | Provides a responsive interface while preserving correctness through sequence-guarded rollback |
| **Simulated API with random failures** | Exercises error handling, rollback, and loading states without requiring a backend |
| **Tailwind CSS v4** | Utility-first styling with the official Vite plugin; no PostCSS configuration needed |
| **Code-split modal** | Reduces the initial bundle size; pre-fetching on hover removes the perceived loading delay |

---

## Testing

The test suite covers store logic, utility functions, UI components, and hook behavior across 17 test files. Key areas include optimistic update rollback, undo/redo sequencing with fake timers, filter pipeline composition, conflict diff computation, and drag-and-drop column ordering utilities.

```bash
npm test
```

---

## Assumptions

- All data is held in memory and resets on page reload. There is no persistent backend.
- Initial task data is loaded from a static JSON file (`src/services/mockTasks.json`), which contains 24 predefined tasks.
- Task IDs are fixed strings defined in the JSON file.
- Simulated API latency ranges from 150 ms to 400 ms per call.
- Toast notifications auto-dismiss after 3 seconds.
- The realtime simulation fires between one and three events per minute per session.
