// Single source of truth for colour: tailwind.config.js reads it for class names,
// and components import it for icon `color` props (icons can't take classes).
const colors = {
  paper: "#F3F4F0", // app background — off-white chart paper
  card: "#FFFFFF", // raised surfaces
  ink: "#0F1D33", // primary text, blue-black
  muted: "#5D6878", // secondary text
  faint: "#7C8593", // placeholders, inactive icons
  rule: "#DCE0DA", // hairlines and input borders
  primary: "#023E8A", // Docora blue, taken from the logo — the only accent
  primaryWash: "#E4EAF4", // selected states, icon wells
  success: "#1E7A52",
  successWash: "#E2F0E8",
  warn: "#9A5B00",
  warnWash: "#F7ECD8",
  danger: "#B3261E",
  dangerWash: "#F8E2E0",
  star: "#D99A00",
};

module.exports = { colors };
