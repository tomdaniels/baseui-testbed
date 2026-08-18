import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

// Styling stays live-imported from the real @picklebet/ui source (same
// principle as the tokens.css cross-repo import) -- only this file's
// ~15 lines of cva wiring are duplicated, because production's own
// `import * as styles from "./Pacman.module.scss"` only type-checks
// under their project's vite-modules typing convention, not ours.
import styles from "../../../../../Dev/skrilla/packages/ui/src/Pacman/Pacman.module.scss";

const pacmanVariants = cva(styles.pacman, {
  variants: {
    tone: {
      light: styles.light,
      dark: styles.dark,
    },
    size: {
      default: styles.sizeDefault,
      sm: styles.sizeSm,
    },
  },
  defaultVariants: {
    tone: "light",
    size: "default",
  },
});

type PacmanProps = VariantProps<typeof pacmanVariants>;

export const Pacman = ({ tone, size }: PacmanProps) => (
  <div
    data-testid="pacman"
    data-tone={tone || "light"}
    data-size={size || "default"}
    className={pacmanVariants({ tone, size })}
  >
    <div />
    <div />
    <div />
    <div />
    <div />
  </div>
);
Pacman.displayName = "Pacman";
