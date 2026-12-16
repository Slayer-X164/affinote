---
name: frontend-implementation
description: Implement, redesign, or visually audit web pages and components from Figma, screenshots, or written UI requirements. Use for landing pages, dashboards, authentication screens, responsive layouts, and frontend design-to-code tasks.
---

# Frontend implementation

Deliver production-ready, visually faithful, responsive interfaces in the existing application. Treat supplied designs as the visual source of truth and repository instructions as the engineering baseline.

## 1. Inspect before editing

- Read applicable AGENTS.md files, package manifests, lockfiles, routes, layouts, global styles, theme tokens, fonts, assets, existing components and data-fetching conventions.
- Identify the affected screen, existing behavior, reusable primitives and integration points. Reuse existing components when suitable; do not recreate the design system unnecessarily.
- Use the installed stack and package manager. For Next.js App Router, prefer server components and keep client boundaries small.
- For substantial work, outline a short implementation and verification plan, then execute it unless the user requested planning only.

## 2. Establish the visual target

- For Figma links, use available Figma MCP tools to retrieve node metadata, design context, screenshots and assets. Extract file key and node ID from the supplied URL. Follow any installed Figma tool-specific workflow and Code Connect mappings.
- Inspect child nodes individually if the parent response is sparse or too large. Obtain a reference screenshot before implementation when possible.
- Record exact layout, section order, dimensions, max widths, padding, gaps, colors, typography, line heights, weights, letter spacing, borders, radii, shadows, image geometry, and auto-layout behavior.
- If screenshots are the only input, derive the visual target from them; distinguish estimated values from inspected design properties. Never claim exact Figma measurements without access.
- If access is blocked, report the limitation and use available references. Do not invent missing assets or claim a verified pixel-perfect match.

## 3. Implement faithfully

- Preserve copy, hierarchy, proportions, brand identity, section ordering, and intended decorative elements. Do not redesign or add visual effects without request.
- Use semantic HTML, native layout primitives, CSS Grid and Flexbox. Reserve absolute positioning for intentional overlays and decoration. Avoid fixed desktop dimensions that break smaller screens.
- Reuse existing design tokens and mapped components. Introduce tokens for genuinely repeated values, not every one-off measurement.
- Split complex pages into meaningful sections and reusable components. Keep page composition readable; avoid giant files, trivial wrappers, duplicated markup and premature abstraction.
- Preserve existing routes, APIs, authentication, payment and business flows unless the task explicitly changes them.

## 4. Assets

- Retrieve original assets using the design tool's supported export workflow. Prefer SVG for supplied vectors and appropriate optimized raster formats for photographs or raster illustrations.
- Store assets locally using meaningful names and the existing asset conventions. Preserve proportions, transparency and intended colors. Never use temporary design URLs in production.
- Use exact existing asset matches where available. Do not replace custom illustrations with emojis, generic stock, approximate CSS drawings or unrelated icons. Do not rasterize the whole interface as an implementation shortcut.
- Verify local files are non-empty and each asset appears in the correct design slot with the correct rendered geometry. Do not distort SVG dimensions.

## 5. Data and architecture

- Keep presentation independent of data sources using typed props and clear feature boundaries. Reuse existing APIs, server queries and state management.
- For future CMS-managed content, centralize editable copy, images, links, product lists, display order and visibility in typed models or existing data sources. Do not build a CMS or database migration merely to implement a UI.
- If real data is unavailable, use clearly identified fixtures where appropriate. Never present fixtures as production records or fake authentication/payment success.
- Keep server state separate from local interaction state; avoid redundant global state and unnecessary client fetching.

## 6. Responsive behavior

- Follow supplied desktop, tablet and mobile designs precisely. Where variants are missing, adapt layouts without changing their visual identity; disclose material assumptions.
- Use content-driven breakpoints, flexible widths, sensible text wrapping and preserved image ratios. Stack or reorganize sections where needed; do not shrink the entire desktop design.
- For full responsive pages, verify 320, 375, 390, 640, 768, 1024, 1280, 1440 and 1920 CSS-pixel widths where practical, plus exact reference frame sizes. For small component changes, verify representative sizes and affected breakpoints.
- Prevent unintended horizontal overflow, overlapping controls and clipped content. Ensure mobile navigation, drawers and touch targets are usable.

## 7. Interaction and accessibility

- Wire navigation, CTAs, forms, menus, dialogs, tabs, accordions and cards to real existing behavior when available. Avoid dead links, fake endpoints or misleading success states.
- Include relevant loading, empty, error, disabled, success, hover, focus and active states. Preserve keyboard interaction, focus management and labels.
- Use semantic headings, appropriate alt text (empty for purely decorative images), accessible names, contrast and reduced-motion support. Flag necessary accessibility deviations from the supplied design.
- Optimize images/fonts, avoid layout shifts, lazy-load appropriate below-fold assets and minimize client JavaScript and unnecessary requests.

## 8. Visual and functional verification

1. Run the app using the repository's normal development command. Use safe local/test data.
2. Capture browser screenshots with Playwright or equivalent at the reference viewport dimensions; wait for relevant fonts/images to load.
3. Compare each section against the supplied reference: typography, wrapping, layout, spacing, dimensions, colors, asset geometry and alignment.
4. Correct visible in-scope mismatches and capture updated screenshots. Do not modify unrelated screens to fix pre-existing issues.
5. Verify responsive widths and interactions, including keyboard use, empty/error states and existing affected workflows. Check for console errors and unexpected overflow.
6. Run relevant lint, type checks, tests and builds using existing scripts. Review the diff for accidental scope changes.
7. If browser/design access or other checks are unavailable, state exactly what remains unverified. Compilation alone is not proof of visual fidelity.

## 9. Completion

Implement directly in the repository when requested, not merely as snippets. Summarize changed files/components, asset and data decisions, integrations, responsive coverage, actual verification results and remaining mismatches or blockers. Keep the report concise and evidence-based.
