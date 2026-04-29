# Simple To Do List App Frontend Architecture Document

**Version:** 1.0
**Date:** 2025-10-28
**Status:** ✅ Complete

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-10-28 | 1.0 | Initial frontend architecture creation | Winston (Architect) |

---

## Template and Framework Selection

### Starter Template Decision

**Selected Approach:** Vite's official React template (`npm create vite@latest`)

**Rationale:**
- **Fast Setup:** Aligns with 1-3 day project timeline specified in PRD
- **Modern Tooling:** Vite provides near-instant HMR (Hot Module Replacement) for excellent developer experience
- **Minimal Configuration:** Pre-configured with React 18+ and minimal boilerplate
- **Performance:** Optimized production builds with automatic code splitting
- **Easy Extension:** Simple to add ESLint, Prettier, and testing frameworks

**Template Characteristics:**
- React 18+ with JSX support
- Vite 5+ for build tooling and dev server
- ES Modules for imports
- Basic project structure ready to extend

**Setup Command:**
```bash
npm create vite@latest todoist-app -- --template react
cd todoist-app
npm install
```

**Additional Setup Required:**
- ESLint configuration for React
- Prettier for code formatting
- Jest + React Testing Library for testing
- CSS Modules configuration (already supported by Vite)

---

## Frontend Tech Stack

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|-----------|---------|---------|-----------|
| **Framework** | React | 18+ | UI component library and rendering | Industry-standard framework, demonstrates modern React skills, component-based architecture aligns naturally with UI structure (TaskInput, TaskItem, TaskList). Most marketable skill for portfolio. |
| **Build Tool** | Vite | 5+ | Development server and production bundler | Modern, fast alternative to CRA. Near-instant HMR, optimized builds with automatic code splitting, simple configuration, minimal setup overhead. |
| **State Management** | React Hooks | Built-in | Local component and app state management | useState and useEffect sufficient for simple app. No Redux/Context API needed - keeps complexity minimal and demonstrates fundamental React patterns. |
| **Routing** | None | N/A | N/A - Single page application | App has single screen with no navigation. No routing library needed, reducing bundle size and complexity. |
| **Styling** | CSS Modules | Built-in (Vite) | Component-scoped styling | Scoped styling without added complexity. No CSS-in-JS overhead. Modern CSS features (Grid, Flexbox, Custom Properties) sufficient. Easy for reviewers to understand. |
| **Testing** | Jest + React Testing Library | Latest | Unit and component testing | Jest as test runner, RTL for component testing, @testing-library/user-event for interactions. Demonstrates testing proficiency critical for portfolio. |
| **Component Library** | None (Custom) | N/A | Build components from scratch | No pre-built components - demonstrates UI development skills. Keeps bundle size minimal and shows ability to build clean, reusable components. |
| **Form Handling** | Native React | Built-in | Input handling and validation | Simple controlled components sufficient for single input field. No form library needed (no complex forms). |
| **Animation** | CSS Transitions | Native | Task add/delete/complete animations | CSS transitions for micro-interactions (fade-out, highlights). No animation library needed - keeps bundle < 100KB target. |
| **Linting** | ESLint | Latest | Code quality enforcement | React recommended config. Industry-standard for catching errors and enforcing conventions. |
| **Formatting** | Prettier | Latest | Consistent code formatting | Standard settings. Automated formatting ensures consistency across codebase. |
| **Icons** | Unicode or Heroicons | N/A or 2.x | Delete button, UI icons | Simple Unicode symbols (✓, ✕) or minimal icon library if needed. Keeps bundle small. |

---

## Project Structure

```
todoist-app/
├── node_modules/
├── public/
│   └── favicon.ico                 # App favicon
├── src/
│   ├── components/
│   │   ├── TaskInput/
│   │   │   ├── TaskInput.jsx       # Task input component
│   │   │   ├── TaskInput.module.css
│   │   │   └── TaskInput.test.jsx
│   │   ├── TaskList/
│   │   │   ├── TaskList.jsx        # Task list container
│   │   │   ├── TaskList.module.css
│   │   │   └── TaskList.test.jsx
│   │   ├── TaskItem/
│   │   │   ├── TaskItem.jsx        # Individual task component
│   │   │   ├── TaskItem.module.css
│   │   │   └── TaskItem.test.jsx
│   │   └── ErrorBoundary/
│   │       └── ErrorBoundary.jsx   # Error boundary for error handling
│   ├── services/
│   │   ├── localStorage.js         # Local Storage service
│   │   └── localStorage.test.js    # Storage service tests
│   ├── styles/
│   │   ├── global.css              # Global styles and CSS variables
│   │   └── reset.css               # CSS reset (optional)
│   ├── utils/
│   │   ├── taskHelpers.js          # Task utility functions (ID generation, validation)
│   │   └── taskHelpers.test.js
│   ├── App.jsx                     # Root application component
│   ├── App.module.css              # App-level styles
│   ├── App.test.jsx                # App integration tests
│   └── main.jsx                    # Application entry point
├── .eslintrc.cjs                   # ESLint configuration
├── .prettierrc                     # Prettier configuration
├── .gitignore
├── index.html                      # HTML entry point (Vite)
├── jest.config.js                  # Jest configuration
├── package.json
├── vite.config.js                  # Vite configuration
└── README.md
```

### File Organization Principles

**Component-Based Folders:**
- Each component gets its own folder containing component file, CSS Module, and test file
- Co-locates related files for better maintainability
- Makes components self-contained and portable

**Services Layer:**
- Isolates data persistence logic (`localStorage.js`) from UI components
- Maintains separation of concerns (UI vs. data)
- Makes testing easier through clear boundaries

**Utilities:**
- Pure functions for task operations (ID generation with `Date.now()` or UUID, validation)
- Reusable helper functions separate from components

**Naming Conventions:**
- Components: PascalCase (e.g., `TaskInput.jsx`)
- CSS Modules: `[ComponentName].module.css`
- Services/Utils: camelCase (e.g., `localStorage.js`)
- Test files: `[fileName].test.jsx` or `[fileName].test.js`

---

## Component Standards

### Component Template

```jsx
import { useState } from 'react';
import PropTypes from 'prop-types';
import styles from './ComponentName.module.css';

/**
 * ComponentName - Brief description of what this component does
 *
 * @param {Object} props - Component props
 * @param {string} props.exampleProp - Description of prop
 */
function ComponentName({ exampleProp, onExampleEvent }) {
  // State management
  const [localState, setLocalState] = useState('');

  // Event handlers
  const handleEvent = () => {
    // Handle event logic
    onExampleEvent?.();
  };

  // Render
  return (
    <div className={styles.container}>
      <p className={styles.text}>{exampleProp}</p>
      <button
        onClick={handleEvent}
        className={styles.button}
        aria-label="Descriptive label for accessibility"
      >
        Action
      </button>
    </div>
  );
}

// PropTypes for runtime validation
ComponentName.propTypes = {
  exampleProp: PropTypes.string.isRequired,
  onExampleEvent: PropTypes.func,
};

// Default props (optional)
ComponentName.defaultProps = {
  onExampleEvent: null,
};

export default ComponentName;
```

### Naming Conventions

**Components:**
- File Names: PascalCase matching component name (e.g., `TaskInput.jsx`, `TaskList.jsx`)
- Component Names: PascalCase, descriptive and specific (e.g., `TaskItem`, not `Item`)
- Folder Names: Match component name exactly (e.g., `TaskInput/TaskInput.jsx`)

**CSS Modules:**
- File Names: `[ComponentName].module.css` (e.g., `TaskInput.module.css`)
- Class Names: camelCase in CSS, accessed as `styles.className` in JSX
- Examples: `.taskInput`, `.addButton`, `.taskItem`, `.deleteButton`

**Props:**
- Naming: camelCase for all props (e.g., `taskText`, `isCompleted`, `onTaskDelete`)
- Event Handlers: Prefix with `on` (e.g., `onTaskAdd`, `onTaskEdit`, `onTaskComplete`)
- Boolean Props: Prefix with `is`, `has`, or `should` (e.g., `isCompleted`, `hasError`)

**State Variables:**
- Naming: camelCase and descriptive (e.g., `tasks`, `inputValue`, `isEditing`)
- Setters: Prefix with `set` (e.g., `setTasks`, `setInputValue`, `setIsEditing`)

**Functions:**
- Event Handlers: Prefix with `handle` (e.g., `handleSubmit`, `handleDelete`, `handleKeyDown`)
- Helper Functions: Descriptive verb phrases (e.g., `generateTaskId`, `validateInput`, `saveToStorage`)

---

## State Management

### State Organization

This application uses React Hooks for all state management - no external state management library is needed. All application state lives in the `App.jsx` component and is passed down to children via props.

**Task Data Structure:**
```javascript
{
  id: 1234567890123,           // Unique ID (timestamp or UUID)
  text: 'Buy groceries',       // Task description
  completed: false,            // Completion status
  createdAt: 1234567890123     // Timestamp for ordering
}
```

### State Management Template

Complete state management pattern for `App.jsx`:

```jsx
import { useState, useEffect } from 'react';
import TaskInput from './components/TaskInput/TaskInput';
import TaskList from './components/TaskList/TaskList';
import { saveTasks, loadTasks } from './services/localStorage';
import { generateTaskId, validateTaskText } from './utils/taskHelpers';
import styles from './App.module.css';

function App() {
  // ========== STATE ==========
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);

  // ========== EFFECTS ==========

  // Load tasks from Local Storage on mount
  useEffect(() => {
    try {
      const loadedTasks = loadTasks();
      setTasks(loadedTasks);
      setError(null);
    } catch (err) {
      console.error('Failed to load tasks:', err);
      setError('Unable to load tasks. Please check your browser settings.');
    }
  }, []); // Empty dependency array - run once on mount

  // Save tasks to Local Storage whenever tasks change
  useEffect(() => {
    if (tasks.length >= 0) {
      try {
        saveTasks(tasks);
        setError(null);
      } catch (err) {
        console.error('Failed to save tasks:', err);
        setError('Unable to save tasks. Please check your browser settings.');
      }
    }
  }, [tasks]); // Re-run when tasks change

  // ========== TASK OPERATIONS ==========

  const handleAddTask = (taskText) => {
    if (!validateTaskText(taskText)) return;

    const newTask = {
      id: generateTaskId(),
      text: taskText.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prevTasks) => [newTask, ...prevTasks]); // Prepend (newest first)
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
  };

  const handleToggleComplete = (taskId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleEditTask = (taskId, newText) => {
    if (!validateTaskText(newText)) return;

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, text: newText.trim() } : task
      )
    );
  };

  const handleDismissError = () => {
    setError(null);
  };

  // ========== RENDER ==========

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>Simple To Do List</h1>
      </header>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <p>{error}</p>
          <button onClick={handleDismissError} aria-label="Dismiss error">✕</button>
        </div>
      )}

      <main className={styles.main}>
        <TaskInput onAddTask={handleAddTask} />
        <TaskList
          tasks={tasks}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      </main>
    </div>
  );
}

export default App;
```

### State Management Principles

**Single Source of Truth:**
- All task data lives in `App.jsx` state
- Child components receive data via props and communicate changes via callbacks
- No duplicate state across components

**Unidirectional Data Flow:**
- Data flows down: App → TaskList → TaskItem
- Events flow up: TaskItem → TaskList → App
- Clear parent-child communication through props

**Immutable State Updates:**
- Always use functional updates: `setTasks((prev) => ...)`
- Never mutate state directly
- Create new arrays/objects: `[...prevTasks]`, `{ ...task }`

**Automatic Persistence:**
- `useEffect` hook watches `tasks` array
- Automatically saves to Local Storage on every change
- Loads on initial mount
- Error handling for Local Storage failures (NFR10)

---
## Styling Guidelines

### Styling Approach

This project uses **CSS Modules** for component-level styling and a **global CSS file** for theme variables. This provides scoped styles without runtime overhead while maintaining a consistent design system.

**Key Principles:**
- CSS Modules for all component styles (scoped by default)
- CSS Custom Properties (variables) for theme consistency
- Modern CSS features (Grid, Flexbox, Custom Properties)
- Mobile-first responsive design
- WCAG AA color contrast requirements (4.5:1 ratio)

### Global Theme Variables

```css
/* src/styles/global.css */

:root {
  /* Colors */
  --color-background: #ffffff;
  --color-surface: #f8f9fa;
  --color-border: #e9ecef;
  --color-text-primary: #212529;
  --color-text-secondary: #6c757d;
  --color-text-muted: #adb5bd;
  --color-primary: #007bff;
  --color-primary-hover: #0056b3;
  --color-danger: #dc3545;
  --color-danger-hover: #c82333;
  --color-success: #28a745;
  --color-task-completed: #6c757d;
  --color-task-active: var(--color-text-primary);

  /* Typography */
  --font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
                      'Helvetica Neue', Arial, sans-serif;
  --font-size-base: 16px;
  --font-size-lg: 20px;
  --font-size-xl: 24px;
  --font-size-sm: 14px;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-bold: 600;
  --line-height-base: 1.5;

  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-xxl: 48px;

  /* Layout */
  --max-width-content: 600px;
  --border-radius-sm: 4px;
  --border-radius-md: 8px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);

  /* Transitions */
  --transition-fast: 150ms ease-in-out;
  --transition-base: 250ms ease-in-out;
}

/* Base Styles */
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
  color: var(--color-text-primary);
  background-color: var(--color-background);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Focus Styles (Accessibility) */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Component Styling Pattern

Example CSS Module (`TaskItem.module.css`):

```css
.taskItem {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-sm);
  transition: box-shadow var(--transition-fast);
}

.taskItem:hover {
  box-shadow: var(--shadow-sm);
}

.checkbox {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.taskText {
  flex: 1;
  font-size: var(--font-size-base);
  color: var(--color-task-active);
  word-break: break-word;
}

.taskText.completed {
  color: var(--color-task-completed);
  text-decoration: line-through;
  opacity: 0.6;
}

.deleteButton {
  flex-shrink: 0;
  padding: var(--spacing-sm);
  background: none;
  border: none;
  color: var(--color-danger);
  font-size: var(--font-size-lg);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.taskItem:hover .deleteButton {
  opacity: 1;
}

/* Responsive */
@media (max-width: 767px) {
  .taskItem {
    padding: var(--spacing-sm);
    gap: var(--spacing-sm);
  }

  .deleteButton {
    opacity: 1; /* Always visible on mobile */
  }
}
```

### Styling Best Practices

1. **Use CSS Custom Properties** for colors, spacing, typography
2. **CSS Modules Class Naming:** camelCase (`.taskItem`, `.addButton`)
3. **Responsive Design:** Mobile-first with `@media (min-width: 768px)` for larger screens
4. **Accessibility:** 4.5:1 contrast ratio, focus indicators on all interactive elements
5. **Animations:** Use CSS transitions (150-250ms), respect `prefers-reduced-motion`
6. **Performance:** Use `transform` and `opacity` for animations, avoid expensive properties

---

## Testing Requirements

### Component Test Template

```jsx
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskInput from './TaskInput';

describe('TaskInput', () => {
  test('renders input field and add button', () => {
    render(<TaskInput onAddTask={() => {}} />);

    const input = screen.getByPlaceholderText(/what needs to be done/i);
    const button = screen.getByRole('button', { name: /add/i });

    expect(input).toBeInTheDocument();
    expect(button).toBeInTheDocument();
  });

  test('calls onAddTask with input value when form is submitted', async () => {
    const handleAddTask = jest.fn();
    const user = userEvent.setup();

    render(<TaskInput onAddTask={handleAddTask} />);

    const input = screen.getByPlaceholderText(/what needs to be done/i);
    await user.type(input, 'Buy groceries');
    await user.keyboard('{Enter}');

    expect(handleAddTask).toHaveBeenCalledWith('Buy groceries');
  });

  test('prevents submission of empty tasks', async () => {
    const handleAddTask = jest.fn();
    const user = userEvent.setup();

    render(<TaskInput onAddTask={handleAddTask} />);

    const input = screen.getByPlaceholderText(/what needs to be done/i);
    await user.type(input, '   '); // Only whitespace
    await user.keyboard('{Enter}');

    expect(handleAddTask).not.toHaveBeenCalled();
  });

  test('clears input after successful submission', async () => {
    const handleAddTask = jest.fn();
    const user = userEvent.setup();

    render(<TaskInput onAddTask={handleAddTask} />);

    const input = screen.getByPlaceholderText(/what needs to be done/i);
    await user.type(input, 'Buy groceries');
    await user.keyboard('{Enter}');

    expect(input).toHaveValue('');
  });
});
```

### Testing Best Practices

1. **Unit Tests:** Test individual components and functions in isolation
2. **Integration Tests:** Test component interactions (e.g., App with TaskList and TaskInput)
3. **Coverage Goals:** Aim for >70% code coverage for services and core logic
4. **Test Structure:** Arrange-Act-Assert pattern
5. **Mock External Dependencies:** Mock Local Storage API, avoid actual browser storage in tests
6. **Descriptive Test Names:** Use clear descriptions of expected behavior
7. **Test User Behavior:** Focus on what users see and do, not implementation details
8. **Accessibility Testing:** Verify ARIA labels and keyboard navigation

### Testing Priorities

**High Priority (Must Test):**
- `localStorage.js`: saveTasks(), loadTasks(), error handling
- `taskHelpers.js`: generateTaskId(), validateTaskText()
- Task CRUD operations: add, delete, toggle complete, edit
- Input validation: empty task prevention, whitespace handling
- Error boundary: catches errors and displays fallback

**Medium Priority (Should Test):**
- Component rendering with various props
- User interactions: Enter key, button clicks, checkbox toggles
- Conditional rendering: empty state, error banner

**Mock Local Storage Setup:**

```javascript
beforeEach(() => {
  const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    clear: jest.fn(),
  };
  global.localStorage = localStorageMock;
});

afterEach(() => {
  jest.clearAllMocks();
});
```

---

## Environment Configuration

This application requires **no environment variables** for the MVP. All data is stored locally in the browser using Local Storage API.

### Development Environment

No `.env` file required. The application runs entirely client-side with no API endpoints, authentication tokens, or external service configurations.

### Production Environment

For production deployment (Vercel/Netlify):
- **No environment variables needed**
- Static site deployment only
- All configuration is build-time (Vite config)

### Future Considerations (Post-MVP)

If the application evolves to include backend services:

```bash
# .env.example (for future reference)
VITE_API_URL=https://api.example.com
VITE_API_KEY=your_api_key_here
```

**Note:** Vite requires `VITE_` prefix for environment variables to be exposed to client-side code.

---

## Frontend Developer Standards

### Critical Coding Rules

**1. Never Mutate State Directly**
```javascript
// ❌ WRONG - Direct mutation
tasks.push(newTask);
setTasks(tasks);

// ✓ CORRECT - Create new array
setTasks([...tasks, newTask]);
```

**2. Always Use Functional State Updates**
```javascript
// ❌ WRONG - Relies on closure
setTasks(tasks.filter(t => t.id !== id));

// ✓ CORRECT - Uses previous state
setTasks((prevTasks) => prevTasks.filter(t => t.id !== id));
```

**3. Prevent XSS by Never Using dangerouslySetInnerHTML**
```javascript
// ❌ WRONG - XSS vulnerability
<div dangerouslySetInnerHTML={{__html: taskText}} />

// ✓ CORRECT - React escapes by default
<div>{taskText}</div>
```

**4. Always Provide ARIA Labels for Interactive Elements**
```javascript
// ❌ WRONG - No accessibility
<button onClick={handleDelete}>✕</button>

// ✓ CORRECT - Screen reader friendly
<button onClick={handleDelete} aria-label="Delete task">✕</button>
```

**5. Use CSS Modules, Not Inline Styles**
```javascript
// ❌ WRONG - Inline styles
<div style={{padding: '16px', color: 'blue'}}>

// ✓ CORRECT - CSS Modules
<div className={styles.taskItem}>
```

**6. PropTypes Are Required for All Components**
```javascript
// ❌ WRONG - No PropTypes
export default TaskInput;

// ✓ CORRECT - With PropTypes
TaskInput.propTypes = {
  onAddTask: PropTypes.func.isRequired,
};
export default TaskInput;
```

**7. Handle Keyboard Events for Accessibility**
```javascript
// ❌ WRONG - Only mouse events
<div onClick={handleClick}>

// ✓ CORRECT - Keyboard accessible
<button onClick={handleClick} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
```

**8. Trim User Input Before Saving**
```javascript
// ❌ WRONG - Spaces preserved
const newTask = { text: inputValue };

// ✓ CORRECT - Trim whitespace
const newTask = { text: inputValue.trim() };
```

**9. Validate Input Before Processing**
```javascript
// ❌ WRONG - No validation
const handleSubmit = () => {
  onAddTask(inputValue);
};

// ✓ CORRECT - Validate first
const handleSubmit = () => {
  if (validateTaskText(inputValue)) {
    onAddTask(inputValue);
  }
};
```

**10. Use Semantic HTML**
```javascript
// ❌ WRONG - Divs for everything
<div className={styles.header}>
  <div>My App</div>
</div>

// ✓ CORRECT - Semantic elements
<header className={styles.header}>
  <h1>My App</h1>
</header>
```

### Quick Reference

**Common Commands:**
```bash
# Development
npm run dev              # Start dev server (localhost:5173)
npm run build            # Build for production
npm run preview          # Preview production build locally
npm test                 # Run tests
npm run test:coverage    # Run tests with coverage report

# Code Quality
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
```

**Key Import Patterns:**
```javascript
// React hooks
import { useState, useEffect } from 'react';

// Components
import TaskInput from './components/TaskInput/TaskInput';

// Services
import { saveTasks, loadTasks } from './services/localStorage';

// Utilities
import { generateTaskId, validateTaskText } from './utils/taskHelpers';

// CSS Modules
import styles from './Component.module.css';

// PropTypes
import PropTypes from 'prop-types';
```

**File Naming:**
- Components: `TaskInput.jsx` (PascalCase)
- Services: `localStorage.js` (camelCase)
- CSS Modules: `TaskInput.module.css`
- Tests: `TaskInput.test.jsx`

**Common Patterns:**

**Controlled Input:**
```javascript
const [value, setValue] = useState('');

<input
  value={value}
  onChange={(e) => setValue(e.target.value)}
  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
/>
```

**Conditional Rendering:**
```javascript
{error && <div role="alert">{error}</div>}
{tasks.length === 0 && <p>No tasks yet!</p>}
```

**Array Mapping:**
```javascript
{tasks.map((task) => (
  <TaskItem key={task.id} task={task} />
))}
```

**Local Storage Pattern:**
```javascript
// Save
localStorage.setItem('todoTasks', JSON.stringify(tasks));

// Load
const tasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
```

---

**Architecture Document Status:** ✅ Complete

**Document Version:** 1.0
**Last Updated:** 2025-10-28
**Next Phase:** Begin Development (Story 1.1: Project Setup)

---