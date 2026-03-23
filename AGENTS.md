# AGENTS.md - Kids Learning Game

Repository for a React-based educational game for children, featuring math and spelling exercises.

## Build Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Linting
npm run lint
```

**Note:** No test suite is currently configured. If adding tests, use Vitest (Vite's recommended test runner).

## Code Style Guidelines

### General
- ES modules with `.jsx` extension for React components
- 2-space indentation
- Semicolons required
- Single quotes for strings
- No trailing commas in objects/arrays
- Max line length: follow existing patterns (approx 100-120 chars)

### Imports
- React hooks: `import { useState, useCallback } from 'react'`
- Local components: `import Component from './components/Component'`
- Local hooks: `import { useHook } from './hooks/useHook'`
- CSS: `import './Component.css'`

### Naming Conventions
- **Components**: PascalCase (`QuestionCard`, `AnswerGrid`)
- **Hooks**: camelCase starting with `use` (`useAudio`)
- **Functions**: camelCase (`handleAnswer`, `buildChoices`)
- **Variables**: camelCase (`question`, `choices`)
- **Constants**: UPPER_SNAKE_CASE for module-level constants
- **CSS Classes**: kebab-case (`question-card`, `answer-grid`)

### Component Structure
```jsx
import { useState } from 'react';
import './Component.css';

function Component({ prop1, prop2 }) {
  // state and handlers
  return (
    <div className="component">
      {/* JSX */}
    </div>
  );
}

export default Component;
```

### State Management
- Use React hooks (`useState`, `useCallback`, `useEffect`, `useMemo`)
- Lift state to `App.jsx` for global game state
- Keep component state local when possible

### Error Handling
- Validate function inputs early with guard clauses
- Use `if (!question) return null` pattern for missing data
- Audio context uses global fallback: `window.ac`

### File Organization
```
src/
├── components/     # React components (.jsx)
├── hooks/         # Custom React hooks (.js)
├── data/          # Static data/constants (.js)
├── assets/        # Images, icons
├── *.css          # Component styles
├── App.jsx        # Main application
└── main.jsx       # Entry point
```

### CSS Guidelines
- Use CSS classes (not CSS-in-JS)
- BEM-inspired naming: `.component-name`, `.element-name`
- Color modifiers: `.color-0`, `.color-1`, etc.
- State classes: `.active`, `.disabled`, `.completed`
- Animations use `@keyframes` with descriptive names

### Performance
- Use `useCallback` for event handlers passed to children
- Use `useMemo` for expensive calculations (emoji row generation)
- Avoid unnecessary re-renders by passing stable references

### ESLint Rules
- Extends: `@eslint/js/recommended`, `react-hooks/recommended`, `react-refresh/vite`
- Special rule: `'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }]`

### Git
- `dist/` and `node_modules/` are ignored
- Do not commit build artifacts or dependencies
