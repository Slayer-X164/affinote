# Engineering instructions

Apply these defaults to every coding task in this repository. Follow more specific applicable repository instructions and explicit task requirements.

## Understand and preserve the project

- Inspect relevant files, manifests, configuration, existing patterns and tests before editing. Trace the actual behavior; do not assume architecture, paths or APIs.
- Check the working tree before edits. Preserve user changes and unrelated work. Never reset, discard or overwrite changes you did not make.
- Prefer the smallest complete solution that meets the requirement. Reuse existing infrastructure; avoid unrelated refactors, formatting churn, speculative abstractions and unnecessary dependencies.
- For nontrivial tasks, identify the root cause or implementation approach and verification steps, then execute. Ask only when a missing decision materially blocks safe progress.
- If asked to implement, deliver working code rather than just a plan. If asked only to review or plan, do not edit.

## Code quality

- Follow existing naming, folder structure, formatting and language conventions. Keep functions and components focused, readable and appropriately sized.
- Use meaningful names, clear types and explicit contracts. Avoid unnecessary any, unsafe casts, suppression directives and magic values. Validate data at trust boundaries.
- Keep business logic, presentation, persistence and external integrations appropriately separated. Avoid duplication when a useful shared abstraction exists; do not abstract speculative future requirements.
- Prefer straightforward solutions over clever ones. Comment on non-obvious intent and constraints rather than restating code. Remove unused imports and new dead code.
- Preserve backwards compatibility and public contracts unless a breaking change is explicitly requested. Update relevant documentation and examples when behavior changes.

## Security and reliability

- Never hardcode credentials, expose secrets in client bundles, print sensitive values or commit real environment files. Use existing environment configuration and safe examples.
- Enforce authentication, authorization and resource ownership on trusted server boundaries. Frontend visibility is not authorization. Validate untrusted input and use parameterized queries or safe ORM operations.
- Preserve database policies, payment verification, webhook validation and existing security controls. Do not weaken safeguards to make a test pass.
- Handle expected failures explicitly; do not swallow errors or return fabricated success. Provide useful safe error messages. Consider timeouts, concurrency, retries and idempotency where relevant.
- Do not run destructive database migrations, production writes, deploys, external side effects or irreversible commands without explicit authorization. Use local/test environments for verification.

## Dependencies, performance and frontend

- Use the existing package manager, lockfile and installed libraries. Add dependencies only when justified; avoid unrelated upgrades and lockfile churn.
- Avoid unnecessary requests, repeated expensive computation, unbounded queries and N+1 access patterns. Optimize based on actual requirements rather than speculation.
- For design implementation, responsive UI work or visual audits, use the frontend-implementation skill when available. Preserve design fidelity, accessible interaction, typed data boundaries and existing functionality.

## Testing and completion

- Add or update targeted tests for changed behavior when the project has an appropriate test setup. Cover important edge cases, failure paths and regressions; do not change assertions merely to hide defects.
- Run relevant existing lint, formatting checks, type checks, tests and build scripts as appropriate. Fix issues introduced by your changes; report unrelated pre-existing failures separately.
- Review the final diff and verify all acceptance criteria. Never claim a test, browser check or build ran successfully unless it actually did.
- Do not commit, push, change branches or deploy unless the user requests it.
- Report what changed, why, verification results and any unresolved limitations or assumptions. Be concise and specific; distinguish observed facts from guesses.
