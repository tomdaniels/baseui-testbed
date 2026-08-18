import { Button as ButtonBase } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { cva, cx } from "class-variance-authority";
import type * as React from "react";

import { Pacman } from "../Pacman/Pacman";
import styles from "./Button.module.scss";

export const buttonVariants = cva(styles.button, {
  variants: {
    color: {
      success: styles.colorSuccess,
      neutral: styles.colorNeutral,
      danger: styles.colorDanger,
      warning: styles.colorWarning,
      info: styles.colorInfo,
    },
    variant: {
      solid: styles.variantSolid,
      outlined: styles.variantOutlined,
      blurred: styles.variantBlurred,
      link: styles.variantLink,
      ghost: styles.variantGhost,
      inverse: styles.variantInverse,
    },
    size: {
      default: styles.sizeDefault,
      md: styles.sizeMd,
      sm: styles.sizeSm,
      xs: styles.sizeXs,
      xxs: styles.sizeXxs,
    },
  },
  defaultVariants: {
    color: "success",
    variant: "solid",
    size: "default",
  },
});

export type BaseProps = Omit<
  React.ComponentProps<typeof ButtonBase>,
  "color"
> & {
  loading?: boolean;
};

const UnstyledButton = ({ loading = false, disabled, ...props }: BaseProps) => (
  <ButtonBase disabled={loading || disabled} {...props} />
);
UnstyledButton.displayName = "Button.Base";

type ButtonColor = NonNullable<VariantProps<typeof buttonVariants>["color"]>;
export type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariants>["variant"]
>;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;

export interface ButtonProps extends BaseProps {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const StyledButton = ({
  className,
  variant = "solid",
  color = "success",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) => {
  // links have no size matrix they are driven by font-size
  const isSizeExempt = variant === "link";

  const pacmanTone = variant === "solid" ? "dark" : "light";
  const pacmanSize = size === "xs" || size === "xxs" ? "sm" : "default";

  return (
    <UnstyledButton
      loading={loading}
      disabled={disabled}
      className={cx(
        buttonVariants({
          color,
          variant,
          size: isSizeExempt ? null : size,
        }),
        className,
      )}
      {...props}
    >
      {loading ? <Pacman tone={pacmanTone} size={pacmanSize} /> : children}
    </UnstyledButton>
  );
};
StyledButton.displayName = "Button";

export const Button = Object.assign(StyledButton, { Base: UnstyledButton });
