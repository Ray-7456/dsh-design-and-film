import React from "react";
export const at = (left, top, width, height) => ({
  position: "absolute",
  left,
  top,
  width,
  height,
});
export const whole = at(0, 0, "100%", "100%"),
  row = { display: "flex", alignItems: "center" },
  ctr = { ...row, justifyContent: "center" };
export const lerp = (a, b, p) => a + (b - a) * p;
export const ramp = (t, start, d) => Math.max(0, Math.min(1, (t - start) / d));
export function glide(t, s, d) {
  let p = ramp(t, s, d);
  return p * p * p * (10 + p * (-15 + 6 * p));
}
export const settle = (t, s, d) => 1 - (1 - ramp(t, s, d)) ** 4;
export const pose = (x = 0, y = 0, z = 1, r = 0) => ({
  transform:
    "translate(" + x + "px," + y + "px) rotate(" + r + "deg) scale(" + z + ")",
});
export const fadeUp = (t, s, d = 0.57, dy = 43, dx = 0) => ({
  opacity: ramp(t, s, d * 0.64),
  ...pose(dx * (1 - settle(t, s, d)), dy * (1 - settle(t, s, d))),
});
export const tap = (t, s, k = 0.05) =>
  1 - k * Math.sin(Math.PI * ramp(t, s - 0.057, 0.208));
export const trim = (t, s, d) => ({
  pathLength: 1,
  strokeDasharray: 1,
  strokeDashoffset: 1 - settle(t, s, d),
});
const splitter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
function lettersOf(text) {
  return Array.from(splitter.segment(text), (part) => part.segment);
}

// Fixed time steps keep previews and exported frames identical, even out of order.
export function Stream({ t, start, duration, text, steps = 9 }) {
  const units = lettersOf(text);
  const step = Math.floor(ramp(t, start, duration) * steps);
  return units.slice(0, Math.ceil((step * units.length) / steps)).join("");
}

export function TaskProgress({ t, start, duration, label, color }) {
  const progress = glide(t, start, duration);
  return (
    <div style={{ ...row, gap: 16, color, fontSize: 34, letterSpacing: 0 }}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="15" stroke="currentColor" opacity=".16" strokeWidth="3" />
        <circle cx="18" cy="18" r="15" stroke="currentColor" strokeWidth="3"
          transform="rotate(-90 18 18)" pathLength="1" strokeDasharray="1"
          strokeDashoffset={1 - progress} opacity={progress > 0 ? 1 : 0} />
        <path d="M11 18l5 5 9-10" stroke="currentColor" strokeWidth="3"
          strokeLinecap="round" strokeLinejoin="round" {...trim(t, start + duration * .75, duration * .25)} />
      </svg>
      {label}
    </div>
  );
}

export function Typing({ t, text, beats, caret = "#ef4b16", stop = Infinity }) {
  const elapsed = beats.filter((b) => t >= b).length;
  const letters = lettersOf(text);
  return (
    <span style={{ whiteSpace: "pre" }}>
      {letters
        .slice(0, Math.round((elapsed * letters.length) / beats.length))
        .join("")}
      <span
        style={{
          display: "inline-block",
          height: "1.04em",
          width: ".052em",
          marginLeft: 4,
          verticalAlign: "-.13em",
          background: caret,
          opacity:
            t > stop
              ? 0
              : elapsed === beats.length && (t - beats.at(-1)) % 0.86 > 0.52
                ? 0
                : 1,
        }}
      />
    </span>
  );
}
export function Pointer({ t, via, clicks = [], size = 54 }) {
  let [s, x, y] = via[0];
  for (const [end, u, v, bend = 34] of via.slice(1)) {
    const p = glide(t, s, end - s);
    x = lerp(x, u, p);
    y = lerp(y, v, p) - Math.sin(p * Math.PI) * bend;
    s = end;
  }
  const scale = clicks.reduce((r, b) => r * tap(t, b, 0.2), 1);
  return (
    <svg
      viewBox="0 0 60 70"
      style={{
        ...at(x - 5, y - 6, size, size * 1.16),
        overflow: "visible",
        zIndex: 50,
        transformOrigin: "5px 6px",
        ...pose(0, 0, scale),
        filter: "drop-shadow(0px 3px 3px #0003)",
      }}
    >
      <path
        d="M5 6L50 39Q54 43 48 44L29 45L17 59Q13 64 12 57Z"
        strokeLinejoin="round"
        stroke="white"
        strokeWidth="4.8"
        fill="#19191c"
      />
    </svg>
  );
}
export function Finger({ t, hits, color = "#fff" }) {
  return hits.map(([s, x, y]) => {
    const k = settle(t, s - 0.07, 0.5);
    return (
      <div
        key={s}
        style={{
          ...at(x - 55, y - 55, 110, 110),
          zIndex: 60,
          borderRadius: "50%",
          background: color + "4d",
          border: "3px solid " + color,
          opacity: ramp(t, s - 0.07, 0.09) * (1 - ramp(t, s + 0.02, 0.39)),
          ...pose(0, 0, 0.25 + k),
        }}
      />
    );
  });
}
