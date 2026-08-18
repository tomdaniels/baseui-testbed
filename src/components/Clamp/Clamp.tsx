// PROTOTYPE (PKB-13479). Built on Button.Base — the shared unstyled/behavioural
// layer (Base UI's Button + loading/disabled wiring) — not @base-ui/react/button
// directly, and not on styled Button either. Clamp's shape/colour/prominence
// cva logic is entirely its own file, so there's no shared variant enum to keep
// in sync between two components (the problem with the earlier Button/Badge
// shared-variant idea).
//
// No separate `tone` axis: Figma's dark/light outliers are just
// color="neutral" at prominence="low" (dark bg, light text) and
// prominence="prominent" (light neutral-ramp bg, dark text) respectively —
// confirmed against the actual token values, not assumed. A standalone
// tone prop that excluded colour/prominence made no sense once that held up.
//
// Interactive vs informational is Clamp's own concept, not a straight
// exposure of Base UI's render/nativeButton — derived purely from whether a
// real `onClick` is present, with `render`/`nativeButton` kept off Clamp's
// public props entirely. Button (built on the same Button.Base) keeps both
// exposed and unrestricted on purpose: Button's job is staying a faithful
// low-level wrapper around Base UI's own API (trust its shape — ADR-0004),
// including patterns like `render={<div/>} nativeButton={false}` + a real
// onClick for a div standing in for a button that needs complex children —
// genuinely intentional expert usage, not a footgun to guard against.
//
// CORRECTED (was wrong for a while): informational Clamp does NOT render
// through Button.Base with nativeButton={false} — that was a real bug.
// Base UI's own docs are explicit: "the button can remain keyboard
// accessible while being rendered as another tag... by specifying
// nativeButton={false}" — nativeButton={false} POLYFILLS button semantics
// (role="button", tabIndex, Enter/Space handlers) onto a non-<button> tag,
// it does not remove them. Button.Base always makes its rendered element
// behave like a button, regardless of nativeButton's value — there is no
// way to get an inert element out of it. So the informational case bypasses
// Button.Base entirely and renders a genuinely plain <span> — same
// reasoning as the deferred Clamp.Link case (Base UI's Button always adds
// button semantics to whatever it renders; anything that shouldn't have
// them can't go through it). Only the interactive (onClick-present) case
// uses Button.Base at all now. The one real usage that doesn't fit either
// branch — EntryHeader.tsx's Clamp-as-Link — is deliberately not solved
// here; Base UI's own docs say links shouldn't render through Button's
// `render` prop at all ("style the <a> element directly with CSS"), so that
// call site needs its own styling path, not a render prop on Clamp.
// Deferred as a separate ticket.
//
// A render-prop + cloneElement + useRenderElement version was tried after
// this and reverted (2026-08-13) — it broke real, working behaviour (hover/
// pressed colour changes, cursor, smooth animation firing) and was less
// clear than this version despite pulling in Base UI's own internal
// useRenderElement hook. Not worth re-attempting without a much more
// careful rebuild; this two-branch version is the known-good baseline.

import type { VariantProps } from "class-variance-authority";
import { cva, cx } from "class-variance-authority";
import { motion } from "motion/react";

import type { BaseProps } from "../Button/Button";
import { Button } from "../Button/Button";
import { Fireworks } from "../Fireworks/Fireworks";
import { ShinyText } from "../ShinyText/ShinyText";

import styles from "./Clamp.module.scss";

// PROTOTYPE (PKB-13479). ShinyText/Fireworks are copied into tdui, not
// imported cross-repo like Pacman's stylesheet — that precedent only holds
// for pure CSS. These are real components using hooks + motion; importing
// them cross-repo resolves `motion/react` (and React) against skrilla's own
// node_modules, giving two separate React module instances in one running
// app — a null-dispatcher "Invalid hook call" crash the moment motion calls
// a hook. Copying keeps everything on tdui's single React/motion install.
//
// Rolled back to flat animateIn/animateShine/animateFireworks booleans,
// matching apps/web's real Clamp exactly (magic numbers included:
// ShinyText duration={1.2} repeatDelay={3}) — not because this is the
// decided shape, but because assuming zero apps/web adoption right now
// while Clamp's other axes are still settling is the honest scope for
// tonight. A composed version was tried (`Clamp.SlideIn` wrapping outside,
// `Clamp.Animate` wrapping inside) and dropped again, not because it was
// wrong, but because a sharper problem surfaced underneath it: hardcoding
// `duration={1.2} repeatDelay={3}` anywhere in Clamp — flat props or
// composed — is a primitive (packages/ui) making a call that belongs to a
// feature (apps/web). Real evidence for this: ShinyText is independently
// used outside Clamp with at least three different timing pairs
// (BetSummary.tsx already uses this exact 1.2/3 pair independently;
// DepositBonus.tsx uses 1.2/1.1; other DepositBonus/ScoreBoard usages rely
// on ShinyText's own default of 4/0) — there's no single "right" preset to
// promote into the primitive layer, because different features want
// different timing on purpose. The likely real fix — floated, not
// designed: `useFireworks`/`useShinyText` hooks taking the timing as
// options and returning a ref, so a feature (EventStatus, say) attaches the
// effect to whatever it renders and owns its own numbers, rather than a
// wrapper component baking one preset in — needs a fresh, dedicated look,
// not a decision made at the tail end of tonight's session. This version
// keeps the known-wrong magic numbers deliberately, matching production,
// because Clamp has heavy real reliance on core business features today
// and zero-migration-cost parity matters more right now than resolving
// this tension.

export const clampVariants = cva(styles.clamp, {
  variants: {
    shape: {
      default: styles.shapeDefault,
      round: styles.shapeRound,
    },
    color: {
      success: styles.colorSuccess,
      neutral: styles.colorNeutral,
      danger: styles.colorDanger,
      warning: styles.colorWarning,
      info: styles.colorInfo,
      gold: styles.colorGold,
    },
    prominence: {
      prominent: styles.prominenceProminent,
      subtle: styles.prominenceSubtle,
      low: styles.prominenceLow,
    },
  },
  defaultVariants: {
    shape: "default",
    color: "neutral",
    prominence: "prominent",
  },
});

type ClampShape = NonNullable<VariantProps<typeof clampVariants>["shape"]>;
type ClampColor = NonNullable<VariantProps<typeof clampVariants>["color"]>;
type ClampProminence = NonNullable<
  VariantProps<typeof clampVariants>["prominence"]
>;

type ClampInteractiveProps = {
  onClick: NonNullable<BaseProps["onClick"]>;
  render?: BaseProps["render"];
  nativeButton?: boolean;
};

type ClampInformationalProps = {
  onClick?: never;
  render?: never;
  nativeButton?: never;
};

export type ClampProps = Omit<
  BaseProps,
  "color" | "onClick" | "render" | "nativeButton"
> & {
  shape?: ClampShape;
  color?: ClampColor;
  prominence?: ClampProminence;
  animateIn?: boolean;
  animateShine?: boolean;
  animateFireworks?: boolean;
  // Clamp has two render modes; "interactive" (button) & "informational" (span)
  // render/nativeButton are not used to replace button with the span, its used
  // to add button a11ly features to the span, not what clamp needs, but the
  // button render path should still support complex children with full a11ly
  // regardless of what node was rendered
} & (ClampInteractiveProps | ClampInformationalProps);

// Clamp-as-link (EntryHeader.tsx, UnauthorizedAlerts.tsx — 7 real sites,
// `asChild` wrapping a real <Link>, no onClick). A bare <a href={to}> was
// built here first and was wrong: apps/web's real Link
// (features/layout/components/shared/Link/Link.tsx) does real work beyond
// rendering an anchor — external-link detection, locale prefix resolution,
// closing menus/modals on navigate via layoutStore, and wrapping GatsbyLink
// for client-side transitions — all of which a bare <a> silently drops.
// Blocked on ticket 10 (link-primitive-design), which already covers this
// exact territory but is itself stale for the same reason: it resolved on
// composing via `render={<GatsbyLink/>}` on Button, which is exactly what
// Base UI's docs say not to do. Needs ticket 10 reopened and re-resolved
// before this can be built for real — stubbed until then.
// TODO(ticket 10): real Clamp.Link, composing with apps/web's actual Link
// rather than bypassing it.
const ClampLink = {};

const ClampBase = ({
  className,
  shape = "default",
  color = "neutral",
  prominence = "prominent",
  onClick,
  children,
  animateIn = false,
  animateShine = false,
  animateFireworks = false,
  disabled,
  ...props
}: ClampProps) => {
  const isInteractive = typeof onClick === "function";
  let content = children;

  if (animateShine) {
    content = (
      <ShinyText duration={1.2} repeatDelay={3}>
        {content}
      </ShinyText>
    );
  }

  if (animateFireworks) {
    content = <Fireworks>{content}</Fireworks>;
  }

  const clampClassName = cx(
    clampVariants({ shape, color, prominence }),
    className,
  );

  const clamp = isInteractive ? (
    <Button.Base
      className={clampClassName}
      data-interactive
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {content}
    </Button.Base>
  ) : (
    <span
      className={clampClassName}
      data-disabled={disabled ? true : undefined}
    >
      {content}
    </span>
  );

  if (animateIn) {
    return (
      <motion.div
        animate={{
          scale: [0.5, 1.1, 1],
          opacity: [0.1, 1],
        }}
        transition={{
          repeat: 0,
          ease: "easeInOut",
          duration: 0.3,
        }}
      >
        {clamp}
      </motion.div>
    );
  }

  return clamp;
};
ClampBase.displayName = "Clamp";

export const Clamp = Object.assign(ClampBase, { Link: ClampLink });
