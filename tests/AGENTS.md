# Test ownership

- Verify observable public contracts and user interaction rather than private
  implementation details.
- Do not skip tests, relax coverage thresholds, or conceal failures.
- Keep component, theme, source-scanner, and architecture tests focused.
- Use isolated Vitest/jsdom unit tests for public behavior and accessible
  semantics. Do not add browser, integration, visual, screenshot, or E2E suites.
- Review rendered viewport, theme, motion, and accessibility behavior
  manually; unit tests do not establish browser geometry.
