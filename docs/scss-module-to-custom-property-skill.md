# Skill: converting an SCSS module's variant system into a CSS custom-property override surface

Companion to the component structure/API/composition skill — that one decides props, shape, and Base-UI-vs-Radix package. This one is narrower: once color and shape are known to be separate axes, this is how to rewrite the actual `.module.scss` so a consumer can override color/shape/state without `!important`, without knowing the component's internal class names, and without depending on stylesheet load order.

Re-derive everything below from the real file each time — a component's `!important` count and its collisions change as components get fixed.

## Before starting: gather the inputs

1. Read the component's `.module.scss` in full, and its `cva` config in the `.tsx`.
2. Grep the module for `!important`. For each hit, note what it's actually overriding — another rule in the same file, or a guess at beating a consumer's className.
3. Grep the module for raw color literals (`#...`, `rgb(`, `oklch(` not wrapped in `var(--...)`) — these are reverse-engineering targets, not values to re-type.
4. For each variant class, list every CSS property it declares. This is the raw input for sorting into axes below.

## The process

### 1. Inventory properties per class, across every value
Table: rows = variant/color values, columns = properties actually set. Build it mechanically from the file — don't design the axes first and go looking for confirmation.

### 2. Sort properties by what they actually vary with
- Only changes with intent (danger/warning/info/accent) → color axis.
- Only changes with structural treatment (solid/outlined/link/ghost) → shape axis.
- Same in every cell (border-radius, font-weight, disabled cursor) → base class.
- A property that shows up in both a shape cell and an unrelated axis's cell (e.g. `height` set by both a `link` shape rule and a `size` rule) is a live collision. Flag it — don't let import order or a stray `!important` decide the winner silently.

### 3. Resolve every raw color literal against the token layer
Match each one to an existing `--color-*` semantic alias. No match means either a real gap in the token layer (raise it) or proof the original never used tokens at all (don't invent a token to quietly cover for that). Either way, the rewritten module contains zero raw color literals — every color is a `var(--color-*)` reference.

### 4. Rewrite each color-axis class to assign custom properties, never CSS properties
A color class's only job is `--btn-color`, `--btn-color-hover`, `--btn-color-pressed`, `--btn-color-bg`, `--btn-fg` (name per component). It must never itself declare `background-color`/`border-color`/`color`. Shape classes consume those properties by name (`.outlined { border-color: var(--btn-color) }`) and never mention a specific `--color-*` token. This is what makes the two axes actually independent — a shape rule works under any color without being told which, and a color rule works under any shape without knowing which one renders it.

### 5. Resolve axis collisions from step 2 without `!important`
- First choice: does the colliding axis even apply to this value? (A `link` isn't a box — `size` shouldn't be handed to it at all. Omit the size class for that value in the component's JS, not in CSS.)
- If it genuinely must apply everywhere, restructure so the two axes stop declaring the same property (a `min-height` instead of `height`, e.g.) rather than forcing a winner.
- `!important` here means the axes weren't orthogonal yet — that's a signal to go back to step 2, not a fix.

### 6. Decide the override story for what you didn't anticipate
- Anticipated one-off (a single call site needs one different color) → same custom-property surface, set inline: `style={{ '--btn-color': 'var(--color-info)' }}`.
- Unanticipated future need (some app className nobody's written yet) → the component's compiled CSS should sit inside one repo-wide `@layer` (check whether it already exists before declaring a second). Anything unlayered the consumer writes then wins automatically, regardless of specificity or bundle order — no per-component decision required.

### 7. Verify against production
Render every color × shape × state combination from the step-1 table and diff it against the current production component — the table is the checklist. Confirm every `!important` present at the start is now gone, or its survival is a written, deliberate exception, not an oversight.

## Worked example

`tdui`'s `src/components/Button` (this repo) is a from-scratch run of this process against `@picklebet/ui`'s real `Button.module.scss` — recolored to gruvbox, structurally identical otherwise. `--btn-color` / `--btn-color-hover` / `--btn-color-pressed` / `--btn-color-bg` / `--btn-fg` are the color-axis properties; `.variantSolid` / `.variantOutlined` / `.variantBlurred` / `.variantLink` / `.variantGhost` only ever read them. The one real collision found (`variantLink`'s `height: auto` vs. the `size` classes' `height`) was resolved by never handing `variant="link"` a size class in `Button.tsx`, not by `!important` on either side.

## Named anti-patterns to watch for

- **A color literal or a `--color-*` token named inside a shape class** — `.outlined { border-color: var(--color-accent) }` instead of `var(--btn-color)`. Proof the axes aren't actually separated yet.
- **`!important` added to make one axis win over another** — the fix is removing the property collision, not weighting one side of it.
- **A "just this once" raw hex surviving the rewrite** — there's no such thing; it's either a token or a flagged gap.
- **Relying on `cx()`/prop order to guarantee an override wins** — `cx`/`cva` only decide which classes land on the element; they have no say over which compiled rule wins in the cascade. That's source order and specificity, decided at build time, independent of JS.
