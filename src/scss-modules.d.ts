// Vite's own ambient declaration (vite/client.d.ts) only types the default
// export, so `import * as styles from "./x.module.scss"` only exposes
// `styles.default`. Vite's css-modules plugin actually emits named exports
// per class too (that's how production's `import * as styles` + `styles.foo`
// pattern works at runtime) — this override adds that so imports of foreign
// packages/ui .module.scss files (Fireworks, ShinyText) using that pattern
// type-check the way they actually run.
declare module "*.module.scss" {
  const classes: { readonly [key: string]: string };
  export = classes;
}
