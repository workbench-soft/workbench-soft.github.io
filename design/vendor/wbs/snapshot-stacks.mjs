export const expoAssets = [
  "date-model.ts",
  ...["picker", "controls", "days", "nav", "sheet"].map((name) => `date-${name}.tsx`),
];

// React Native controls in design/react-native/. The list grows, so an older snapshot holds fewer.
export const expoControls = [
  ...[
    "action-look",
    "field-look",
    "keys",
    "motion",
    "overflow",
    "placement",
    "roving",
    "surface",
    "theme",
  ].map((name) => `wbs-${name}.ts`),
  ...[
    "accordion",
    "alert",
    "anchored",
    "announcer",
    "button",
    "card",
    "checkbox",
    "choice-row",
    "dialog",
    "disclosure-header",
    "empty-state",
    "field-label",
    "field-note",
    "glyph",
    "icon-button",
    "list-row",
    "menu-list",
    "menu",
    "modal-frame",
    "panel",
    "popover-surface",
    "popover",
    "pressable",
    "progress",
    "provider",
    "radio-group",
    "radio-ring",
    "scroll",
    "segmented-control",
    "select-dom",
    "select-list",
    "select-options",
    "select",
    "sheet",
    "switch",
    "tabs",
    "text-field",
    "text",
    "text-input",
    "toast",
    "toolbar",
    "tooltip",
  ].map((name) => `wbs-${name}.tsx`),
];

const webComponents = [
  "web-button.css",
  "web-button.mjs",
  "web-accordion.mjs",
  "web-accordion.d.mts",
];
const androidComponents = ["WbsAccordion.kt"];

export const componentAssets = [
  ...webComponents,
  ...androidComponents,
  "web-button-example.html",
  "web-accordion-example.html",
];

export const stackFiles = {
  web: ["tokens.css", "tokens.ts", ...webComponents],
  expo: ["tokens.ts", ...expoAssets, ...expoControls],
  android: ["android-values.xml", "android-values-night.xml", "WbsTokens.kt", ...androidComponents],
  ios: ["WbsTokens.swift"],
  json: ["tokens.json"],
};
