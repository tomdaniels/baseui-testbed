# apps/web `IconButton` scan — results

Companion to `apps-web-iconbutton-scan-skill.md`. Reconnaissance only — nothing in either repo was changed. Question being answered: does the rebuilt Button (composition-only, no `icon` prop, no dedicated `IconButton`) already cover real usage, or is `Button.Separator` needed before real `IconButton` can be retired?

**Method:** `grep -rn "IconButton" apps/web/src --include="*.tsx"`, then every hit's import line was checked to confirm it resolves to the real `@picklebet/ui` `IconButton` (`packages/ui/src/IconButton/IconButton.tsx`), not a same-named local component. Two false positives excluded this way: `TrashIconButton` (`features/pickems/components/pick-slip/TrashIconButton.tsx`) and `InteracBankAccountAddIconButton` (`features/wallet/components/interac/InteracBankAccountAddIconButton.tsx`) both wrap plain `Button` directly, not real `IconButton` — they're part of the main audit's already-logged ~20 icon-only-via-className sites, not this population. Same for the `styles.iconButton` className hit in `sections/Betting/Betslip/components/BetslipFooter.tsx:256` (a `Skeleton`/`Button`, coincidental class name, already in the main audit's icon-trigger cluster).

**Total real `IconButton` call sites in apps/web: 7**, across 5 files. For each, "divider meaningful?" was checked against the actual rendered class (`IconButton.module.scss`'s `.split` + `.split.<variant>` border-right rule), not assumed from `label` presence alone — in all 3 cases where `label` is present, no call site's `className` touches or hides `.split`, so the divider genuinely renders in all 3.

## Findings table

| File:Line | `label`? | `iconSize` | `variant` | `className` override | Classification |
|---|---|---|---|---|---|
| `features/pickems/PickemsContest.tsx:121` | no | — | `secondary` | `accountButton` (fixed 2.5rem square, `border-radius:20%`, `padding:0`) | Icon-only, no label — already covered by plain composition |
| `features/entries/components/bets/BetEntryCashOut.tsx:147` | no | — | `blurred` | `secondaryButton` (fixed 2.5rem square, `border-radius:1.875rem`) | Icon-only, no label — already covered |
| `features/entries/components/bets/BetEntryCashOut.tsx:155` | no | — | `blurred` | `secondaryButton` (same as above) | Icon-only, no label — already covered |
| `features/layout/components/shared/StreamButton.tsx:92` | no | — (`size="xxs"`) | `danger` | `streamButton` (padding + forced 14px svg) | Icon-only, no label — already covered |
| `features/promotions/components/Promotions.tsx:139` | **yes** (`secondaryBtnText` or `"Learn More"`) | `sm` | `blurred` | `iconButton`/`small`/`extraPaddingRight` (font-size + svg width + padding trick — does **not** touch `.split`) | Icon + label, divider **visually meaningful** (`.split.blurred` border-right renders, unoverridden) |
| `features/layout/components/FullScreenError.tsx:47` | **yes** (`"Reload"`) | — | none (defaults `primary`) | none | Icon + label, divider **visually meaningful** (`.split.primary` renders, no override at all) |
| `features/layout/components/FullScreenError.tsx:50` | **yes** (`"Go Home"`) | — | `secondary` | none | Icon + label, divider **visually meaningful** (`.split.secondary` renders, no override) |

No "custom `className` overriding IconButton's own look" cases beyond the four structural square-dimension overrides above, and none of those touch or defeat the divider — they only fight the outer box shape (same structural-deviation bucket the main audit already established: defer, don't internalize into Button).

## Recommendation: don't build `Button.Separator`

**Real count: 3 sites, in 2 files** (`Promotions.tsx` ×1, `FullScreenError.tsx` ×2) actually render the icon|label divider. The other 4 of 7 real `IconButton` sites are icon-only and already fully covered today by `<Button><Icon/></Button>` composition — no gap, no action needed there.

3 sites is too small and too inconsistent a population to justify a dedicated `Button.Separator` primitive:
- Three different `variant`s in play (`blurred`, default/`primary`, `secondary`) with no shared styling beyond "some border-right, some colour."
- No shared layout pattern — `Promotions.tsx` also carries `iconSize="sm"` and two extra ad hoc className hooks (`small`, `extraPaddingRight`) that a generic `Separator` part wouldn't remove the need for anyway.
- Both files are one-off leaf UI (a full-screen error page, a promo card CTA), not a repeated pattern across the app.

Handle these 3 case-by-case at migration time (e.g. a manual `<span className={styles.divider}/>` per site, styled to that call site's real colour) rather than building and maintaining a shared API surface for a population this small. Retiring the real `IconButton` is not blocked by a missing `Button.Separator` — it's blocked only by these 3 sites needing a manual divider added inline when migrated, which is a trivial, contained change.
