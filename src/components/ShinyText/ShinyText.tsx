// Copied verbatim from packages/ui/src/ShinyText/ShinyText.tsx (PKB-13479
// parity work) — not the component under prototype, so no changes made here.
//
// Copied rather than imported cross-repo: unlike Pacman's stylesheet (pure
// CSS, no runtime dependency), this is a real component using hooks + motion.
// Importing it cross-repo resolves `motion/react` (and React itself) against
// skrilla's own node_modules, not tdui's — two separate React module
// instances in one running app, which crashes with "Invalid hook call" /
// null dispatcher the moment motion calls a hook. Copying keeps everything
// resolving against tdui's own single React/motion install.

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cx } from "class-variance-authority";

import styles from "./ShinyText.module.scss";

type ShinyTextProps = {
  children?: ReactNode;
  duration?: number;
  delay?: number;
  repeatDelay?: number;
  className?: string;
  overlayClassName?: string;
  /** Increment to fire the animation once. When omitted, the intersection observer controls looping. */
  trigger?: number;
};

const ShinyText = ({
  children,
  duration = 4,
  delay = 0,
  repeatDelay = 0,
  className,
  overlayClassName,
  trigger,
}: ShinyTextProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={cx(styles.shinyTextWrapper, className)}>
      <span>{children}</span>
      <motion.span
        key={trigger}
        className={cx(styles.shinyTextOverlay, overlayClassName)}
        animate={
          trigger !== undefined && isVisible
            ? { backgroundPositionX: ["200%", "-200%"] }
            : isVisible
              ? { backgroundPositionX: ["200%", "-200%"] }
              : false
        }
        transition={{
          duration,
          repeat: trigger !== undefined ? 0 : Infinity,
          delay,
          repeatDelay,
          ease: "linear",
        }}
      >
        {children}
      </motion.span>
    </div>
  );
};

export { ShinyText };
