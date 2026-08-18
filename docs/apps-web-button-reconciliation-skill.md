# Skill: reconciling apps/web's real Button usage against the rebuilt color/variant/size matrix

Companion to the SCSS-to-custom-property skill and the component structure/API/composition skill. Those cover *how to convert one component's styling* and *how to redesign one component's API*. This one is the actual audit: walk every real `Button` usage in `apps/web`, and for each, decide whether it maps cleanly onto the rebuilt `color`/`variant`/`size` matrix, or deviates — and if it deviates, whether Button should internalize that need or the consumer should keep owning it.

Goal stated by the user: 90-95% of real usage should map cleanly onto a `color`×`variant`×`size` combination once this is done. The end target is `apps/web` adopting the Base UI Button for real, not just a comparison exercise.

## Ground truth: the rebuilt Button's actual current shape

Re-derive this from `~/wrkspce/p/tdui/src/components/Button/Button.tsx` and `Button.module.scss` before starting — this section is a snapshot, not a guarantee it's still accurate by the time you read it.

- **`color`** (the real `SemanticColor` vocabulary from `packages/ui/src/types.ts`, not the old conflated enum): `success` | `neutral` | `danger` | `warning` | `info`. Routes through `--color-*` semantic aliases in `packages/design-tokens/tokens.css`, never a raw ramp primitive.
- **`variant`** (shape only, no color): `solid` | `outlined` | `blurred` | `link` | `ghost` | `noStyle`. `noStyle` is a true bare-HTML escape hatch (empty `cva` base, no injected classes at all — matches `ToggleGroup.Item`'s real `noStyle: ""` precedent) and ignores `color`/`size` entirely.
- **`size`**: `default` | `md` | `sm` | `xs` | `xxs`. Doesn't apply to `variant="link"` or `variant="noStyle"` (omitted at the composition layer, not fought with CSS).
- **`loading`**: boolean, merges with `disabled`, swaps children for a `Pacman` spinner. Distinct from **skeleton/placeholder state**, which is explicitly *not* built yet — the real fix is a sibling `ButtonSkeleton`/`Skeleton.Button` sharing Button's `size` vocabulary, not a prop on Button. Don't treat every "swap to a loading-ish placeholder" call site as the same bucket — see the ternary-classification step below.
- **`render`/`nativeButton`**: Base UI polymorphism, pass-through with zero inference on our side (deliberately — see `Button.tsx`'s history if you want the reasoning). This is the mechanism that replaces `LinkButton` entirely: `<Button color="danger" variant="solid" render={<Link to="..." />}>` gets real navigation + real semantic color + zero duplicated styling logic.
- **Deliberately not supported, on purpose, not a gap to "fix" mid-audit**: icon slot (`IconButton`/`Icon` work is on another branch, finish that first), `gutterTop` (external-spacing props don't belong on primitives — see the "no margin on components" principle below).

## Already-known findings — don't rediscover these, verify and build on them

- **`LinkButton`** (`apps/web/src/features/layout/components/shared/LinkButton/LinkButton.tsx`) reaches into `buttonVariants` from `@picklebet/ui` directly and glues it onto the app's own router-aware `Link`. Real usage (grepped across ~20+ call sites) is overwhelmingly `variant="primary"`/`"danger"`/`"info"` — **never** `variant="link"`. It's not "redundant by `Button variant="link"`" — it's redundant by `render={<Link/>}` composition for *any* variant. Treat every `LinkButton` call site as a `render={<Link to={...} />}` candidate, colored/shaped by whatever it actually visually is (usually `solid`), not by the word "Link" in its name.
- **`Button variant="link"` direct usage** (14 real hits at last count) is, in every sampled case, a same-page JS action (`onClick={() => setModal(...)}`, `onClick={() => handleClose()}`) — never real navigation (`href`/`to`). Real navigation goes through `Link`/`LinkButton` exclusively. Don't assume a `variant="link"` call site needs `render={<Link/>}` composition just because of the name — check whether it actually navigates.
- **`AboutLinks.tsx`** branches three ways (`SupportLink` / `Button variant="link"` / the app's own `Link`) depending on a link's data shape, and hand-applies one shared `className={styles.link}` across all three to keep them visually consistent. That class sets `flex: 1` — a full-width menu-row need, the opposite of shrink-to-fit. This is exactly why `.variantLink` in the rebuilt Button doesn't declare `width` at all (see `Button.module.scss`) — don't reintroduce a `max-content`-style assumption while auditing more link call sites; check what the *rebuilt* variant already does before assuming a gap.
- **Skeleton is fragmented at least four ways** already, independent of Button's own `skeleton` prop: (1) `<Button skeleton={bool}>` (7 real hits, 5 of which *also* pass `loading` on the same element — confirms these two states genuinely coexist in production, it's not a hypothetical), (2) hand-rolled `<Skeleton className={styles.someButtonShapedClass} />` next to a real Button, never touching the prop (`CreditCard.tsx`, `Skrill.tsx`, `NZWithdraw.tsx`, `Interac.tsx`, `AddCardFormSkeleton.tsx`), (3) pure-CSS fakes with no `Skeleton` component at all (`BetslipFooter.tsx`: `cx(styles.button, styles.skeletonButton)`), (4) `WithdrawAUDForm.tsx` uses *both* the `skeleton` prop *and* a hand-rolled override className on the same element — direct evidence the built-in prop already wasn't sufficient on its own. None of this needs solving inside this reconciliation pass — Skeleton is deferred — but log every hit under the "loading-state ternary, not a color/variant/size deviation" bucket (see below) rather than trying to force it into the matrix.
- **No margin on components**: a component should only own internal spacing; external spacing relative to siblings belongs to whatever's arranging them. `gutterTop` is the real, already-confirmed example — most consumers turned it off. Watch for the same shape elsewhere (a boolean prop that just adds `margin-*`) and default to "defer to consumer, don't internalize" without needing to re-litigate it each time.

## Before starting: gather the inputs

1. `grep -rn "Button" apps/web/src --include="*.tsx"` for the import, then narrow to actual `<Button` JSX usages (not `IconButton`, `ButtonGroup`, `RemoveButton`, `ButtonSwitch`, `CountdownButton` — those are separate components with their own eventual reconciliation pass; note where they wrap `Button` internally, don't fold their call sites into this one).
2. For each hit, read enough surrounding context (not just the grep line — variant/size/className/onClick frequently span multiple JSX attribute lines) to capture every prop actually passed, not just `variant`.
3. Cross-reference `CountdownButton.tsx`'s pattern (a separate component composing `<Button>` conditionally per its own state, never touching Button's internals) as the model for "this is a consumer composing on top of Button," distinct from "this is Button missing a capability."

## The process, per call site (or per identical-pattern group)

### 1. Extract every prop, not just `variant`
The old `variant` enum conflates color and shape, so it's tempting to treat "what's the variant" as the whole question. It isn't. Also capture: `size`, `className` (and what CSS it actually applies — read the referenced `.module.scss` rule, don't assume from the name), `icon`, `loading`, `skeleton`, `gutterTop`, `disabled` (and what drives it), `onClick` (and whether it navigates or performs an in-page action), `type`, any spread props (`{...rest}`) whose origin isn't visible at the call site.

### 2. Classify the deviation, if any
- **Clean match**: `color`/`variant`/`size` alone reproduce the current look and behavior exactly. No further action — this is the 90-95%.
- **Structural deviation**: extra `className` touches layout (width, margin, flex, padding, position). Ask *why* — a genuine one-off layout need (defer to consumer, keep the className) or evidence of a missing Button capability (icon layout, a size the scale doesn't have) worth flagging for a future pass, not silently absorbed now.
- **Color deviation**: extra `className` touches background/text color, or a raw hex/token reference bypassing `color`. Almost always means the real intent is a `color` value the old conflated `variant` couldn't express — flag as a near-certain candidate for a clean `color` prop fix, not a permanent override.
- **State-logic deviation**: a ternary or conditional swaps the rendered element entirely (Button vs. `Skeleton` vs. `Link` vs. nothing), or swaps `variant`/`disabled` based on some third piece of state beyond simple `loading`. Catalog the actual branching logic, not just "it's conditional" — this is where the skeleton fragmentation and `AboutLinks`-style multi-component branches live.
- **Wrapper-level**: usage goes through `LinkButton`/`SupportLink`/`NextBettingButtons`/etc. Reconcile at the wrapper's own definition (does the wrapper still need to exist once Button supports `render`?), not by auditing its internal call sites as if they were independent Button deviations.

### 3. Decide: internalize or defer
For every non-clean-match deviation, make an explicit call: does Button (or its size/color/variant vocabulary) need to grow to cover this, or is this a genuine one-off that should stay as consumer-side composition (a wrapping component, a `render` composition, an explicit `style`/`className` for a single unusual case)? Write down which, and why — this is the actual deliverable, not just a list of mismatches. Default toward "defer" for anything that's a single call site or a pure layout concern; default toward "internalize" for anything recurring across multiple unrelated call sites or anything that's really a `color` in disguise.

### 4. Map the old variant enum to the new axes
Old structural-only enum values had no independent color concept — they defaulted to whichever `--color-accent`/generic token they happened to hardcode. Use this as the starting map, verify against the actual current SCSS rather than trusting it blindly:

| Old `variant` | New `variant` | Likely new `color` |
|---|---|---|
| `primary` | `solid` | `success` (was `--color-accent`, which now aliases through `--color-success`) |
| `secondary` | `blurred` or `outlined` (check the actual fill vs. border-only rule) | `neutral` |
| `outlined` | `outlined` | `neutral` (verify — may vary per call site if a semantic color was implied by context) |
| `blurred` | `blurred` | `neutral` |
| `danger` | `solid` | `danger` |
| `warning` | `solid` | `warning` |
| `info` | `solid` | `info` |
| `link` | `link` | `success` by default (was `--color-accent`), but check each site — some may imply a different semantic color from context |
| `noStyle` | `noStyle` | irrelevant, `noStyle` ignores `color` |

## Deliverable

A structured table, one row per unique call site or identical-pattern group: file:line, every prop captured, proposed `color`/`variant`/`size`, deviation classification, internalize-vs-defer decision with reasoning, confidence. Group by deviation type in the summary, not just file order — the point is to see how much of the 5-10% deviation clusters into a small number of real, recurring gaps versus genuine one-offs.

## Anti-patterns to watch for while auditing

- **Trusting the old `variant` name as if it already encodes color correctly** — it's exactly the conflation being fixed; always check the actual rule, don't pattern-match on the string.
- **Treating every skeleton-adjacent ternary as the same problem** — four different real patterns exist today (see above); conflating them into one "skeleton gap" loses the information about which pattern is actually most common and worth fixing first.
- **Auditing a wrapper's internal call sites as if they were independent Button deviations** — reconcile at the wrapper's definition.
- **Silently "fixing" a finding mid-audit** (e.g., inventing a new `color` value because one call site seems to need it) instead of logging it as a decision for review — this is a reconnaissance pass, not an implementation pass.
