import React, { useState } from "react";
import styles from "./App.module.scss";
import type { ButtonProps } from "./components/Button/Button";
import { Button } from "./components/Button/Button";
import { Clamp } from "./components/Clamp/Clamp";

const colors = ["success", "neutral", "danger", "warning", "info"] as const;
const variants = [
  "solid",
  "outlined",
  "blurred",
  "link",
  "ghost",
  "inverse",
] as const;
const sizes = ["default", "md", "sm", "xs", "xxs"] as const;

const clampColors = [
  "success",
  "neutral",
  "danger",
  "warning",
  "info",
  "gold",
] as const;
const clampProminences = ["prominent", "subtle", "low"] as const;

const ButtonDemo = () => {
  const [size, setSize] = useState<ButtonProps["size"]>("xs");
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>color × variant</h2>
        <div
          className={styles.grid}
          style={{ "--grid-cols": variants.length } as React.CSSProperties}
        >
          <span title="empty span for grid alignment" />
          {variants.map((variant) => (
            <span key={variant} className={styles.rowLabel}>
              {variant}
            </span>
          ))}
          {colors.map((color) => (
            <React.Fragment key={`${color}-label`}>
              <span className={styles.rowLabel}>{color}</span>
              {variants.map((variant) => (
                <Button
                  key={`${color}-${variant}`}
                  color={color}
                  variant={variant}
                  size={size}
                  disabled={disabled}
                  loading={loading}
                >
                  Button
                </Button>
              ))}
            </React.Fragment>
          ))}
        </div>

        <div className={styles.controls}>
          <label className={styles.controlLabel}>
            size
            <select
              value={size}
              onChange={(event) =>
                setSize(event.target.value as ButtonProps["size"])
              }
            >
              {sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={disabled}
              onChange={(event) => setDisabled(event.target.checked)}
            />
            disabled
          </label>

          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={loading}
              onChange={(event) => setLoading(event.target.checked)}
            />
            loading
          </label>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          Button.Base (behaviour only, no styling/props/pacman)
        </h2>
        <div className={styles.row}>
          <Button.Base>Base button</Button.Base>
        </div>
        <p style={{ color: "var(--color-text)" }}>
          Built on{" "}
          <Button
            variant="link"
            color="info"
            render={<a href="https://base-ui.com/" />}
            nativeButton={false}
          >
            base-ui
          </Button>{" "}
        </p>
        <pre>{`{ <Button variant="link" color="info" render={<a href="https://base-ui.com/" nativeButton={false} /> }`}</pre>
        <div>
          learn{" "}
          <Button
            variant="link"
            color="neutral"
            render={
              <a href="https://base-ui.com/react/components/button#rendering-as-another-tag" />
            }
            nativeButton={false}
          >
            nativeButton
          </Button>{" "}
          to become a gawd at polymoprhism
        </div>
        <div className={styles.row}>
          <Button
            color="info"
            variant="outlined"
            render={<a href="#render-prop" />}
            nativeButton={false}
          >
            Renders as &lt;a&gt;
          </Button>
        </div>
      </div>
    </>
  );
};

const ClampDemo = () => {
  const [animateIn, setAnimateIn] = useState(false);
  const [animateShine, setAnimateShine] = useState(false);
  const [animateFireworks, setAnimateFireworks] = useState(false);
  const [disabled, setDisabled] = useState(false);

  return (
    <>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          colour × prominence (shape=default)
        </h2>
        <div
          className={styles.grid}
          style={
            { "--grid-cols": clampProminences.length } as React.CSSProperties
          }
        >
          <span title="empty span for grid alignment" />
          {clampProminences.map((prominence) => (
            <span key={prominence} className={styles.rowLabel}>
              {prominence}
            </span>
          ))}
          {clampColors.map((color) => (
            <React.Fragment key={`${color}-label`}>
              <span className={styles.rowLabel}>{color}</span>
              {clampProminences.map((prominence) => (
                <Clamp
                  key={`${color}-${prominence}`}
                  color={color}
                  prominence={prominence}
                  onClick={() => console.log("yo")}
                  animateIn={animateIn}
                  animateShine={animateShine}
                  animateFireworks={animateFireworks}
                  disabled={disabled}
                >
                  Clamp
                </Clamp>
              ))}
            </React.Fragment>
          ))}
        </div>

        <div className={styles.controls}>
          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={animateIn}
              onChange={(event) => setAnimateIn(event.target.checked)}
            />
            animateIn
          </label>

          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={animateShine}
              onChange={(event) => setAnimateShine(event.target.checked)}
            />
            animateShine
          </label>

          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={animateFireworks}
              onChange={(event) => setAnimateFireworks(event.target.checked)}
            />
            animateFireworks
          </label>

          <label className={styles.controlLabel}>
            <input
              type="checkbox"
              checked={disabled}
              onChange={(event) => setDisabled(event.target.checked)}
            />
            disabled
          </label>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>shape</h2>
        <div className={styles.row}>
          <Clamp color="info" shape="default">
            shape=default
          </Clamp>
          <Clamp color="info" shape="round">
            shape=round
          </Clamp>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          Figma's dark/light — no separate axis, just neutral × prominence
        </h2>
        <div className={styles.row}>
          <Clamp color="neutral" prominence="low">
            "dark" = neutral / low
          </Clamp>
          <Clamp color="neutral" prominence="prominent">
            "light" = neutral / prominent
          </Clamp>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          real states — informational (🧩 Clamp Status)
        </h2>
        <div className={styles.row}>
          <Clamp color="neutral" prominence="low">
            ✓ FINAL
          </Clamp>
          <Clamp color="success" prominence="prominent">
            ✓ VERIFIED
          </Clamp>
          <Clamp color="neutral" prominence="low">
            WIN
          </Clamp>
          <Clamp color="neutral" prominence="prominent">
            VOID
          </Clamp>
          <Clamp color="danger" prominence="subtle">
            CLOSED
          </Clamp>
          <Clamp color="danger" prominence="prominent">
            LIVE
          </Clamp>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          urgency escalation (30M → 15M → 3M, same background)
        </h2>
        <div className={styles.row}>
          <Clamp color="neutral" prominence="low">
            30M
          </Clamp>
          <Clamp color="warning" prominence="low">
            15M
          </Clamp>
          <Clamp prominence="prominent" color="danger">
            3M
          </Clamp>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>
          real interactive usage (default Button.Base behaviour, no render
          override)
        </h2>
        <p style={{ color: "var(--color-text-subtle)", fontSize: "0.8125rem" }}>
          19 of 29 real `&lt;Clamp&gt;` usages in apps/web pass `onClick`
          directly — interactive is the dominant case, not the exception. None
          look like Figma's collapse/expand/delete/more showcase symbols; these
          four are grounded in actual call sites instead.
        </p>
        <div className={styles.row}>
          <Clamp
            color="danger"
            prominence="subtle"
            onClick={() => console.log("dismiss alert — GlobalAlerts.tsx")}
          >
            ✕ Dismiss
          </Clamp>
          <Clamp
            color="neutral"
            prominence="low"
            onClick={() =>
              console.log(
                "toggle meeting group — MeetingGroup.tsx: onClick={() => setIsOpen(!isOpen)}",
              )
            }
          >
            Show all races
          </Clamp>
          <Clamp
            color="success"
            prominence="prominent"
            onClick={() => console.log("bet now cta — BetNowCta.tsx")}
          >
            Bet now
          </Clamp>
          <Clamp
            color="neutral"
            prominence="low"
            onClick={() =>
              console.log(
                "remove selection — PickSlipPick.tsx: onClick={doRemoveSelection}",
              )
            }
          >
            ✕
          </Clamp>
        </div>
      </div>
    </>
  );
};

const demos = { button: ButtonDemo, clamp: ClampDemo } as const;

export const App = () => {
  const [demo, setDemo] = useState<keyof typeof demos>("button");
  const Demo = demos[demo];

  return (
    <div className={styles.page}>
      <div className={styles.row}>
        {(Object.keys(demos) as Array<keyof typeof demos>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setDemo(key)}
            style={{
              fontWeight: demo === key ? 700 : 400,
              textDecoration: demo === key ? "underline" : "none",
            }}
          >
            {key}
          </button>
        ))}
      </div>
      <Demo />
    </div>
  );
};
