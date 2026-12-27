// Validate the included horizontal composition before loading Chromium.
const fs = require("node:fs");
const path = require("node:path");

function validate(s, languages) {
  const errors = [];
  const check = (ok, key, msg) => { if (!ok) errors.push(key + " — " + msg); };
  if (!s || typeof s !== "object") return ["story.json — expected an object"];
  const {keys, send, choice, finish} = s.timing || {};
  const beats = Array.isArray(keys) ? keys : [];
  const timeline = [...beats, send, choice, finish, s.seconds];
  check(beats.length && timeline.every((v, i) => Number.isFinite(v) && v >= 0 &&
    (i === 0 || v > timeline[i - 1])), "timing", "expected increasing keys, send, choice, finish, seconds");
  check(send >= 1 && choice - send >= 2.3 && finish - choice >= 2.6 && s.seconds - finish >= 1.5,
    "timing", "allow time for typing, click, result and closing shot");
  check([0, 1, 2].includes(s.selected), "selected", "use 0, 1 or 2");
  check(Number.isInteger(s.fps) && s.fps > 0 && Number.isInteger(s.seconds * s.fps), "fps", "expected whole frames");
  check(s.width === 1920 && s.height === 1080, "layout", "adapt the composition before resizing");
  check(/^#[0-9a-f]{6}$/i.test(s.accent), "accent", "expected #RRGGBB");
  function label(value, key, max) {
    if (typeof value !== "string" || !value.trim() || /[\r\n]/.test(value)) {
      errors.push(key + " — expected a nonempty single line");
      return;
    }
    // Conservative copy budget. Font metrics and line breaks still need a visual check.
    const width = Array.from(value).reduce((n,c) => n + (c.codePointAt(0) > 255 ? 2 : 1), 0);
    check(width <= max, key, "shorten copy or adapt layout (" + width + "/" + max + ")");
  }
  label(s.name, "name", 32);
  label(s.mark, "mark", 2);
  const langs = languages ?? Object.keys(s.languages || {});
  check(langs.length, "languages", "at least one locale required");
  for (const l of langs) {
    const c = s.languages?.[l];
    if (!/^[a-zA-Z0-9-]+$/.test(l) || !c || !Object.hasOwn(s.languages,l)) {
      errors.push("languages — unknown locale " + l);
      continue;
    }
    for (const [k,n] of Object.entries({prompt:38,question:36,heading:32,tagline:44})) label(c[k],l+"."+k,n);
    if (c.progress) label(c.progress,l+".progress",28);
    if (!Array.isArray(c.choices) || c.choices.length !== 3 || new Set(c.choices).size !== 3)
      errors.push(l+".choices — provide three different options");
    else c.choices.forEach((v,i) => label(v,l+".choices["+i+"]",i===s.selected ? 16 : 19));
    if (!Array.isArray(c.result) || c.result.length !== 3) errors.push(l+".result — expected three rows");
    else c.result.forEach((row,i) => {
      const key = l+".result["+i+"]";
      if (!Array.isArray(row) || row.length !== 3) errors.push(key+" — expected three cells");
      else row.forEach((v,j) => label(v,key+"["+j+"]",[8,27,10][j]));
    });
  }
  return errors;
}

module.exports = validate;
if (require.main === module) {
  try {
    const story = JSON.parse(fs.readFileSync(path.join(__dirname,"src/story.json"),"utf8").replace(/^\uFEFF/,""));
    const errors = validate(story, process.argv[2]?.split(","));
    if (errors.length) throw Error(errors.join("\n"));
    console.log("OK — structure and copy budgets passed. Check rendered frames next.");
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
