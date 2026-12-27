const assert = require("node:assert/strict");
const validate = require("../skills/agent-launch-film-dsh/assets/starter/validate.cjs");
const story = require("../skills/agent-launch-film-dsh/assets/starter/src/story.json");
for (const selected of [0, 1, 2]) assert.deepEqual(validate({...story, selected}), []);
for (const selected of [-1, 3, "1"]) assert.ok(validate({...story, selected}).length);
for (const mutate of [
  s => s.languages.ZH.choices.pop(),
  s => s.languages.ZH.choices[1] = s.languages.ZH.choices[2],
  s => s.languages.EN.result[0].pop(),
  s => s.languages.EN.prompt = "A".repeat(60),
  s => s.timing.choice = s.timing.send,
  s => s.timing.keys.reverse(),
  s => s.languages = {},
  s => s.seconds = s.timing.finish,
]) {
  const copy = structuredClone(story);
  mutate(copy);
  assert.ok(validate(copy).length);
}
assert.ok(validate(story, ["XX"]).length);
console.log("Storyboard tests passed");
