// Stylelint for the CSS under src: CSS Modules plus the shared sheets in src/styles.
const camelOrKebab = "^[a-z][a-zA-Z0-9]*$|^[a-z][a-z0-9]*(-[a-z0-9]+)*$";

export default {
  extends: ["stylelint-config-standard"],
  rules: {
    // Owner rule: no CSS gradients anywhere.
    "function-disallowed-list": [
      ["linear-gradient", "radial-gradient", "conic-gradient", "/^repeating-/"],
      { message: "No CSS gradients (owner rule). Use a flat colour or an art file." },
    ],

    // CSS Modules: class names are read in TSX as styles.fooBar (camelCase); the shared sheets in src/styles use kebab-case.
    "selector-class-pattern": [camelOrKebab, { message: "Use camelCase (CSS Modules) or kebab-case (shared sheets)." }],
    "keyframes-name-pattern": [camelOrKebab],
    "selector-pseudo-class-no-unknown": [true, { ignorePseudoClasses: ["global", "local", "export"] }],
    "property-no-unknown": [true, { ignoreProperties: ["composes"] }],
    // composes names a camelCase class, and custom properties hold font stacks with proper names such as Georgia.
    "value-keyword-case": ["lower", { camelCaseSvgKeywords: true, ignoreProperties: ["composes", "/^--/"] }],

    // Range syntax (width >= 40rem) needs Safari 16.4 and newer Android WebViews; the prefix form works everywhere.
    "media-feature-range-notation": "prefix",
    // Notation and spacing preferences only; no effect on the rendered page.
    "alpha-value-notation": null,
    "hue-degree-notation": null,
    "import-notation": null,
    "number-max-precision": null,
    "comment-empty-line-before": null,
    "rule-empty-line-before": null,
    "custom-property-empty-line-before": null,
    "declaration-empty-line-before": null,
    "at-rule-empty-line-before": null,
    // Per side padding is kept where each side takes its own safe area inset.
    "declaration-block-no-redundant-longhand-properties": null,
    // Reordering rules to satisfy this would change the cascade, which is not a lint fix.
    "no-descending-specificity": null,
    // iOS Safari still needs -webkit-text-size-adjust, and clip stays in the visually hidden pattern for old engines.
    "property-no-vendor-prefix": [true, { ignoreProperties: ["/text-size-adjust$/"] }],
    "property-no-deprecated": [true, { ignoreProperties: ["clip"] }],
  },
};
