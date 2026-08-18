# Skill: scan real `IconButton` usage in apps/web to decide its fate

Short, dense — companion to `apps-web-button-reconciliation-skill.md`, not a repeat of it. Goal: find every real `IconButton` usage, classify what it actually needs, and answer one question: **does the rebuilt Button (composition-only, no `icon` prop, no dedicated IconButton) already cover real usage, or does it need `Button.Separator` (or something else) before `IconButton` can be retired?**

## Ground truth (re-derive from source, this is a snapshot)

- Real `IconButton` (`packages/ui/src/IconButton/IconButton.tsx` + `.module.scss`) composes the *old* `Button` and adds nothing of its own except icon-centering (`> span { height:100%; display:flex; align-items:center }`) and a `.split` divider (`border-right`, colour keyed to `props.variant`). It sets **no width/height/padding of its own** — its whole outer shape is 100% inherited from whatever `size`/`variant` gets passed to the underlying `Button`. Icon SVG is hardcoded `26×24px` regardless of size (a real gap in the old component, likely moot now — see below).
- The rebuilt Button (`~/wrkspce/p/tdui/src/components/Button/Button.tsx`) has no `IconButton`, no `icon` prop, no `noStyle`. Icon-only is already just `<Button><Icon/></Button>` — works today for free, since `.button`'s base is `display:inline-flex; align-items:center; justify-content:center; gap: var(--space-8)`, which already centers a lone child and spaces multiple children.
- `Button.Separator` (a sub-part for the icon|label divider, mirroring `.split`) was discussed but deliberately **not built** — real scope unknown. This scan is what determines whether it's needed at all.
- The main Button audit already found ~20 icon-*only* button sites that don't use `IconButton` at all (hand-rolled via `Button` + className fighting variants at magic-number square dimensions) — `noStyle` (now `Button.Base` + composition) was the correct answer at only 3 of them. Those are a separate, already-logged population — don't re-count them here, but do cross-reference if a site uses *both* patterns.

## What to actually do

1. `grep -rn "IconButton" apps/web/src --include="*.tsx"` — find every real import + usage (watch for local components also named `IconButton`, same shadowing risk as the `RemoveButton`/`Button` false-positives found earlier — verify the import source per file, don't trust the name alone).
2. For each call site, extract: `label` (present or not — this is the icon+divider vs. icon-only fork), `iconSize` (`"sm"` or unset), `variant`/`color` passed through, any extra `className`, and what's actually inside as `children` (a single icon, an icon + text, something else).
3. Classify each into:
   - **Icon-only, no label** → already covered by plain `<Button><Icon/></Button>` composition. No gap.
   - **Icon + `label`, wants the `.split` divider look** → this is the population that actually needs `Button.Separator` (or an equivalent). Count these specifically — they're the deciding evidence.
   - **Icon + `label`, divider not actually visually meaningful** (check the real rendered CSS, don't assume from the prop) → may already be a plain composition case once verified.
   - **Custom `className` overriding IconButton's own look** → same treatment as the main audit's structural-deviation bucket: defer unless it recurs.
4. Cross-check against the ~11+9 icon-only sites already logged in the main audit results doc (`apps-web-button-audit-results.md`) for any overlap or contradiction.

## Deliverable

A short table (file:line, label present?, iconSize?, variant/color, classification) plus a direct recommendation: build `Button.Separator` (with a proposed minimal API, if the evidence supports it), or don't (if icon+divider usage turns out rare/inconsistent enough to handle case-by-case). State the real count driving the recommendation — don't hedge with "some sites need X," give the number.

## Do not

- Re-audit the ~20 icon-only-via-className sites already logged in the main audit — reference them, don't redo them.
- Fix or modify anything in either repo. Reconnaissance only, same as the main audit.
- Assume `label` presence alone means the divider is wanted — verify against the actual rendered CSS/class, the same "don't trust the name, check the rule" discipline that caught real findings in the main audit.
