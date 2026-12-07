// Lists UI text that won't be translated: JSX text not wrapped in t(), and English keys missing from i18n/my.js or i18n/th.js.
// Run from frontend/: node scripts/check-i18n.js   (exits 1 when anything is missing)
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const load = (lang) => new Function(fs.readFileSync(path.join(root, "i18n", `${lang}.js`), "utf8").replace("export default", "return"))();
const dicts = { my: load("my"), th: load("th") };

const files = [];
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|jsx)$/.test(e.name)) files.push(p);
  });
["screens", "components", "navigation", "utils", "constant"].forEach((d) => walk(path.join(root, d)));
// Country names stay in English for now; sample notifications stand in for backend content.
const skip = ["constant/data/countries.js", "constant/data/notification.js"];
files.push(path.join(root, "App.js"));

// String literals passed straight to t(...), including both arms of a ternary; skips the {vars} object.
function tStrings(src, i) {
  const out = [];
  for (let depth = 1; i < src.length && depth > 0; i++) {
    const c = src[i];
    if (c === "(" || c === "{" || c === "[") depth++;
    else if (c === ")" || c === "}" || c === "]") depth--;
    else if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1;
      const raw = src.slice(i + 1, j);
      if (depth === 1 && c !== "`") out.push(c === '"' ? JSON.parse(`"${raw}"`) : raw.replace(/\\'/g, "'"));
      i = j;
    }
  }
  return out;
}

const keys = new Map();
const unwrapped = [];
const textProps = "title|label|placeholder|body|hint|error|subtitle|titleText|subTitle|accessibilityLabel|cost|content";
const add = (key, file) => key && !keys.has(key) && keys.set(key, path.relative(root, file));

for (const file of files.filter((f) => !skip.includes(path.relative(root, f)))) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(/\bt\(/g)) tStrings(src, m.index + 2).forEach((k) => add(k, file));
  // JSX props (label="…") and object keys ({ title: "…" })
  for (const m of src.matchAll(new RegExp(`(?:\\s(?:${textProps})=|(?:^|[{,])\\s*(?:${textProps}):\\s*)"([^"]+)"`, "gm"))) add(m[1], file);
  // title={busy ? "Sending…" : "Send code"}
  for (const m of src.matchAll(new RegExp(`\\s(?:${textProps})=\\{([^{}]*\\?[^{}]*)\\}`, "g"))) for (const q of m[1].matchAll(/"([^"]+)"/g)) add(q[1], file);
  for (const m of src.matchAll(/>\s*([^<>{}]*[A-Za-z][^<>{}]*?)\s*<\//g)) {
    // person names in sample data are not UI text
    if (!/[=;]|=>/.test(m[1]) && !/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(m[1].trim())) unwrapped.push(`${path.relative(root, file)}: ${m[1].trim()}`);
  }
}

// skips icon names, doses, blood types, file names, mime types and emails
const isText = (k) => /[a-z]/i.test(k) && !/^[a-z]+(-[a-z]+)*$/.test(k) && !/^\d+mg$/.test(k) && !/^[A-Z]{1,3}$/.test(k) && !/^[\w.@-]+[./@][\w.-]+$/.test(k);
let missing = 0;
for (const lang of Object.keys(dicts)) {
  const gaps = [...keys].filter(([k]) => isText(k) && !(k in dicts[lang]));
  missing += gaps.length;
  gaps.forEach(([k, f]) => console.log(`missing ${lang}: ${JSON.stringify(k)}  (${f})`));
}
unwrapped.forEach((u) => console.log(`not wrapped in t(): ${u}`));
console.log(`\n${keys.size} keys, ${missing} missing translations, ${unwrapped.length} unwrapped texts`);
process.exit(missing || unwrapped.length ? 1 : 0);
