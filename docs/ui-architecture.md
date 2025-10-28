# Simple To Do List App Frontend Architecture Document

**Version:** 1.0
**Date:** 2025-10-28
**Status:** In Progress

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