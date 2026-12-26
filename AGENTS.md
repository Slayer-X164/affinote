# Affinote repository instructions

These rules apply throughout the repository. Read any instructions in the directories you change. Keep changes focused on the user's request and preserve unrelated work.

## Tailwind CSS only

- Use Tailwind utility classes in `className` for all new or changed UI styling, including layout, typography, gradients, shadows, responsive states, pseudo-elements and interactions.
- **Never create a stylesheet.** No `.css`, `.module.css`, Sass, Less or equivalent files. Do not add CSS imports, edit existing stylesheets (including `globals.css`), or add custom selectors, keyframes, `@apply` or theme rules unless the user explicitly requests a stylesheet change. Preserve existing Tailwind setup and imports.
- No `<style>` tags, styled-jsx, CSS-in-JS, injected CSS, static inline styles or DOM style assignments. Do not add a styling library or a dependency that requires a new stylesheet.
- Prefer existing tokens, utilities and project class helpers. Use Tailwind arbitrary values and variants when needed. Extract repeated combinations into components or typed variant maps.
- Keep class names complete and statically discoverable. Use `active ? "bg-rose-500" : "bg-slate-100"`, never `bg-${color}-500`. Map user choices to allowed classes. Use syntax supported by the installed Tailwind version.
- Use Tailwind for static presentation and the existing Motion integration for animation. Motion may control animated values through animation props or bound MotionValues. Keep fixed design values in Tailwind. For example, use `className="rounded-2xl bg-rose-100 p-4"` with `animate={{ y: [0, -4, 0] }}`. Avoid two systems controlling the same transform.
- If a design seems to require custom CSS, first try utilities, arbitrary variants, SVG geometry or Motion. Explain any remaining limitation instead of silently adding CSS. Do not rewrite unrelated legacy styling.

## Hugeicons only

- Use **Hugeicons exclusively** for all new or changed UI icons. Import `HugeiconsIcon` from `@hugeicons/react` and named icon definitions from `@hugeicons/core-free-icons`.
- Never install or import Lucide (`lucide-react`, `lucide`) or any other icon library. Replace non-Hugeicons icons in copied UI snippets before use. Leave unrelated legacy code alone.
- Use the closest available Hugeicons equivalent. Keep custom SVG artwork for template illustrations and branding only. Give icon-only buttons accessible names.

## Before editing

- Check `git status --short` and inspect the relevant code, tests, `package.json`, lockfile and configuration. Follow existing naming, imports and directory structure.
- Use npm with the root `package-lock.json`. Respect any separate package boundary in a Worker. Do not add another lockfile, upgrade unrelated packages or install a dependency for functionality already available.
- Keep the diff small. Do not revert user edits, reformat unrelated files or edit generated files under `.next/`, `.open-next/` or `.wrangler/`.

## Next.js and TypeScript

- Use the App Router conventions in `app/`. Default to Server Components. Put `"use client"` at the smallest practical boundary for hooks, events, Motion and browser APIs.
- Keep database clients, privileged SDKs, secrets and binding access in server-only modules. Pass only the serializable data the client needs.
- Use existing types and validation helpers. Validate untrusted inputs on the server. Prefer narrowing `unknown` over casting. Do not hide errors with `any`, suppression comments or weaker lint and build settings.
- Keep the initial server and client render deterministic. Avoid unseeded randomness, local time, viewport reads and browser storage in hydration-sensitive rendering. Use stable seeds or effects for particles and browser state.
- Use existing image and font helpers. Reserve image dimensions, provide useful alt text and avoid loading every template's assets on every page.

## Templates and editing

- Before adding a template, trace at least two comparable templates from registration and defaults through editing, preview, save and shared viewing. Inspect the related code in `app/`, `components/`, `data/` and `lib/`.
- **Reuse the existing editing blocks**, field validation, image upload and crop controls, preview shell and persistence flow. Extend a shared block only when its existing API cannot handle the requirement. Do not build a second editor.
- Keep template IDs stable. Align defaults, types, editor fields and renderer keys. Provide fallbacks for missing optional fields so old purchases and shared links still render. Never replace saved customer content with demo data.
- Keep preview and final rendering consistent. Test empty fields, long messages, image replacement and saved instances. Check another template when changing a shared block.
- Use Motion for coordinated sequences. Reuse existing imports and avoid a second animation package. Prefer transforms and opacity, avoid per-frame React state, and stop inactive animations. Clean up listeners, timers and animation frames on replay and unmount.
- Support reduced motion, keyboard navigation, visible focus and accessible control names. Keep decorative layers out of the tab order and prevent them from intercepting taps.
- Design mobile-first. Check narrow and short screens, safe areas, dynamic viewport height, touch controls and in-app browsers. Keep content reachable with the keyboard open.

## OpenNext and Cloudflare Workers

- Treat Cloudflare Workers via OpenNext as the deployment target. Inspect `next.config.ts`, `open-next.config.ts` and `wrangler.toml` before runtime or deployment changes. Follow the installed adapter's conventions.
- Do not switch routes to `runtime = "edge"` just because the deployment uses Workers. Verify runtime support against the installed adapter and configured compatibility flags.
- Prefer Web APIs and existing binding helpers. Check Node-specific packages for Worker compatibility. Avoid native binaries, child processes, persistent local file writes and assumptions about long-lived servers in request handlers.
- Never store request data, credentials or user state in mutable module globals. Await required writes. Use the existing Worker lifecycle or queue mechanism for deferred work. Do not rely on untracked promises or timers after returning a response.
- Keep private data out of shared caches. Review cache keys, access checks and invalidation when changing rendering or caching.
- Preserve bindings, routes, compatibility dates, flags and scheduled jobs unless the task requires changes. Treat `cloudflare/photos/` and `workers/checkout-maintenance/` as separate concerns. Check their own configuration before editing.
- Do not deploy, publish, run production migrations or modify live resources without explicit authorization. Inspect scripts for side effects before running them.

## Customer data, photos and checkout

- Preserve private R2 photo access. Reuse existing server-side authorization and upload helpers. Validate file type, size and access to the target object. Never make a bucket public to fix a preview.
- Treat IDs, prices, discounts, payment status and ownership from the browser as untrusted. Resolve amounts and entitlements server-side. Preserve Razorpay signature verification and idempotent processing across retries, webhooks and checkout maintenance.
- Preserve existing database permissions and migration practices. Never bypass access controls to fix a query. Keep schema changes backward compatible with existing template instances.
- Never commit secrets, expose private values through `NEXT_PUBLIC_`, or log customer messages, private photo URLs, payment payloads or tokens. Document new environment variable names with safe placeholders in `.env.example`.

## Before finishing

1. Review `git status --short`, staged and unstaged diffs, and untracked files. Check for new stylesheets, changes to global CSS, style tags, inline styling, non-Hugeicons icon imports or dependencies, generated files and accidental secrets. Fix violations introduced by this task.
2. Read `npm run` and use the actual repository scripts for relevant lint, type checks, tests and builds. Run focused regression tests for changed behavior. For documentation-only changes, check the document and diff.
3. For runtime or deployment changes, run the project's OpenNext build and local Worker preview when available. Exercise affected routes in the Worker runtime. A successful Next.js dev run alone does not verify Worker compatibility.
4. For UI changes, inspect mobile and desktop layouts. For animated templates, test transitions, pause, replay and reduced motion. Use local fixtures or test credentials for checkout and never make a real charge.
5. Report changed files, checks performed, failures and anything unverified. Do not claim a build, deployment or visual check that did not happen.
