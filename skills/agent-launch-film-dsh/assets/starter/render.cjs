const { bundle } = require("@remotion/bundler");
const {
  openBrowser,
  selectComposition,
  renderStill,
  renderMedia,
} = require("@remotion/renderer");
const fs = require("fs"),
  path = require("path"),
  story = require("./src/story.json");
const { keys, send, choice, finish } = story.timing;
const checking = process.argv[2] === "check";
const languages = process.argv[3]
  ? process.argv[3].split(",")
  : Object.keys(story.languages);
const errors = require("./validate.cjs")(story, languages);
if (errors.length) throw Error(errors.join("\n"));
const seconds = process.argv[4]
  ? process.argv[4].split(",").map(Number)
  : [
      send - 0.15,
      send + 0.72,
      choice - 0.3,
      choice + 0.12,
      choice + (finish - choice) * 0.20,
      choice + (finish - choice) * 0.37,
      finish - 0.35,
      story.seconds - 0.3,
    ];
if (seconds.some((v) => !Number.isFinite(v) || v < 0 || v >= story.seconds))
  throw Error("Sample outside timeline");
(async () => {
  const winChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  const browserExecutable =
    process.env.CHROME_PATH ||
    (fs.existsSync(winChrome) ? winChrome : undefined);
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.jsx") });
  const browser = await openBrowser("chrome", { browserExecutable });
  try {
    const dir = checking ? "proof" : "film";
    fs.mkdirSync(dir, { recursive: true });
    for (const k of languages) {
      const opts = { serveUrl, browserExecutable, puppeteerInstance: browser };
      const composition = await selectComposition({ ...opts, id: "Demo-" + k });
      if (checking) {
        for (const s of seconds) {
          const frame = Math.min(
            composition.durationInFrames - 1,
            Math.round(s * story.fps),
          );
          await renderStill({
            ...opts,
            composition,
            frame,
            scale: 0.5,
            output: path.join(dir, k + "-" + s + ".png"),
          });
        }
      } else {
        const outputLocation = path.join(dir, "demo-" + k + ".mp4");
        if (fs.existsSync(outputLocation))
          throw Error(
            "Choose a new output path or archive the earlier render: " +
              outputLocation,
          );
        await renderMedia({
          ...opts,
          composition,
          codec: "h264",
          pixelFormat: "yuv420p",
          crf: 16,
          jpegQuality: 97,
          concurrency: Number(process.env.WORKERS) || 4,
          outputLocation,
        });
      }
    }
  } finally {
    await browser.close({ silent: true });
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
