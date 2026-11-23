# Quick Warfarin V2 tickets

## TICKET-01 — Make GitHub Pages deploy the Vue app

- Status: done
- Scope: Use `main`, Node 22, `npm ci`, and the Vite build. Remove the unused Jekyll workflow.
- Acceptance: A push to `main` runs the Vue build and publishes `dist`.

## TICKET-02 — Remove the conflicted production artifact

- Status: done
- Scope: Keep generated `dist` out of source control and let CI produce it.
- Acceptance: No tracked `dist` files or merge-conflict markers remain.

## TICKET-03 — Add a major-bleeding safety gate

- Status: done
- Scope: Require an explicit major-bleeding check before showing the calculator’s INR dose-adjustment output.
- Acceptance: Major bleeding shows urgent protocol text and no regimen recommendation.

## TICKET-04 — Fail closed on dosing and regimen state

- Status: done
- Scope: Validate INR/TWD, recalculate on tablet-strength changes, and clear stale regimens.
- Acceptance: Invalid input cannot publish a recommendation; displayed regimens match current inputs.

## TICKET-05 — Correct follow-up and tablet calculations

- Status: done
- Scope: Use local calendar dates, calendar-month periods, finite tablet values, and unique summary keys.
- Acceptance: Month-end dates, empty quantities, and multiple same-strength schedules produce stable results.

## TICKET-06 — Add regression coverage and remove dead code

- Status: done
- Scope: Test the pure calculation/date helpers with Node’s built-in test runner and remove unused calculator paths.
- Acceptance: `npm test` passes without adding a dependency.

## TICKET-07 — Refresh vulnerable transitive dependencies

- Status: done
- Scope: Apply non-major `npm audit` fixes and keep the lockfile current.
- Acceptance: `npm audit --omit=dev` reports zero vulnerabilities.

## TICKET-08 - Redesign the clinical workspace UI

- Status: done
- Scope: Use Noto Sans Thai Looped, a red-white semantic theme, consistent icons, reduced-motion-safe transitions, responsive navigation, and shadcn-style Vue primitives.
- Acceptance: The production build passes, core dosing/follow-up behavior remains covered by tests, and the interface remains keyboard/focus accessible on narrow screens.
