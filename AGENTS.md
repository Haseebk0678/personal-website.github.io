# Branch workflow

- Before editing files, check the current branch and working tree.
- For each new task, create and switch to a descriptive branch from the latest available main unless the user specifies another base. Never edit directly on main.
- Continue related changes on the existing task branch. Preserve unrelated work when switching tasks.

# Tests

Write all new and changed tests in GIVEN / WHEN / THEN format. Use named Playwright steps for the initial state, action and expected result.

# Engineering approach

Before implementing a change, inspect the existing architecture, deployment constraints and tests. Check relevant skills first, including frontend-patterns for UI work. Explain consequential design decisions and tradeoffs briefly. Prefer small reusable components, minimal state and dependencies, and accessible HTML. Plan keyboard, focus, responsive layout, reduced motion and failure behavior where applicable. Keep the portfolio and downloadable preview working offline. Run the relevant checks and report any unverified behavior.
