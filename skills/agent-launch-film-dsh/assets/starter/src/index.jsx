import React from "react";
import {
  AbsoluteFill,
  Composition,
  registerRoot,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ArrowUp, Check, ArrowRight } from "lucide-react";
import {
  at,
  whole,
  row,
  ctr,
  pose,
  glide,
  Stream,
  TaskProgress,
  fadeUp,
  tap,
  Typing,
  Pointer,
} from "./motion";
import s from "./story.json";

const ink = "#231f1b",
  paper = "#f7f5f0",
  accent = s.accent;
const { keys, send, choice, finish } = s.timing;
const frameStyle = {
  ...whole,
  background: paper,
  color: ink,
  fontFamily: 'Arial,"Noto Sans SC","Microsoft YaHei",sans-serif',
  letterSpacing: -1,
};
const brand = (
  <div style={{ ...row, gap: 20, fontSize: 48, fontWeight: 600 }}>
    <span
      style={{
        ...ctr,
        width: 72,
        height: 72,
        borderRadius: 22,
        color: paper,
        background: accent,
        font: "italic 52px Georgia",
      }}
    >
      {s.mark}
    </span>
    {s.name}
  </div>
);
function Movie({ lang }) {
  const t = useCurrentFrame() / s.fps,
    copy = s.languages[lang];
  const reveal = choice + (finish - choice) * 0.23;
  const push = glide(t, reveal, (finish - reveal) * 0.85);
  const sent = glide(t, send + 0.08, 0.58),
    picked = glide(t, choice + 0.1, 0.59),
    end = glide(t, finish, 0.64);
  return (
    <AbsoluteFill style={frameStyle}>
      {s.audio && <Audio src={staticFile(s.audio)} />}
      <div
        style={{
          ...whole,
          opacity: 1 - end,
          ...pose(0, -end * 60, 1 + 0.055 * push - 0.04 * end),
        }}
      >
        <div style={{ ...at(285, 242, 1350), ...pose(0, -118 * sent) }}>
          {brand}
        </div>
        <div
          style={{
            ...at(285, 394, 1350, 230),
            borderRadius: 49,
            background: "white",
            boxShadow: "0 18px 80px #342c1b12, 0 0 0 2px #3018040d",
            opacity: 1 - sent,
            ...pose(0, -135 * sent, 1 - 0.06 * sent),
          }}
        >
          <div style={{ ...at(58, 40), fontSize: 59, fontWeight: 500 }}>
            <Typing
              t={t}
              text={copy.prompt}
              beats={keys}
              caret={accent}
              stop={send}
            />
          </div>
          <span
            style={{
              ...at(1220, 117, 86, 86),
              ...ctr,
              background: ink,
              color: "white",
              borderRadius: 90,
              ...pose(0, 0, tap(t, send)),
            }}
          >
            <ArrowUp size={48} />
          </span>
        </div>
        <div
          style={{
            ...at(285, 375, 1350),
            opacity: sent * (1 - picked),
            ...pose(0, 85 * (1 - sent) - 75 * picked),
          }}
        >
          <div style={{ fontSize: 70, fontWeight: 550 }}>
            <Stream t={t} start={send + .32} duration={.72} text={copy.question} />
          </div>
          {copy.choices.map((x, i) => {
            const selected = t >= choice && i === s.selected;
            return (
              <div
                key={x}
                style={{
                  ...at(i * 460, 205, 423, 123),
                  ...ctr,
                  gap: 18,
                  borderRadius: 34,
                  background: selected ? accent : "white",
                  color: selected ? "white" : ink,
                  fontWeight: 500,
                  fontSize: 40,
                  ...fadeUp(t, send + 1.02 + i * 0.09),
                  scale: i === s.selected ? tap(t, choice) : 1,
                }}
              >
                {selected ? <Check size={41} /> : null}
                {x}
              </div>
            );
          })}
        </div>
        <div style={{ ...at(285, 254, 1350), opacity: picked }}>
          {copy.progress && (
            <div style={{ position: "absolute", right: 0, top: -110 }}>
              <TaskProgress t={t} start={choice + .19} duration={reveal - choice + .22}
                color={accent} label={copy.progress} />
            </div>
          )}
          <div style={{
            ...at(-44, -20, 1438, 666), background: "white", borderRadius: 40,
            boxShadow: "0 18px 72px #342c1b0d",
            clipPath: "inset(0 0 " + (100 * (1 - glide(t, reveal - .28, .84))) + "% 0 round 40px)",
          }} />
          <div style={{ position: "relative", ...fadeUp(t, reveal - .13, .44, 22) }}>
            <div style={{ fontSize: 76, fontWeight: 600, marginBottom: 59 }}>
              {copy.heading}
            </div>
            {copy.result.map(([person, task, time], i) => (
              <div
                key={i}
                style={{
                  ...row,
                  fontSize: 44,
                  height: 151,
                  gap: 34,
                  borderTop: "2px solid #dedad2",
                  ...fadeUp(t, reveal + 0.14 + 0.20 * i),
                }}
              >
                <span style={{ width: 214, fontWeight: 650, color: accent }}>
                  {person}
                </span>
                <ArrowRight size={37} />
                <span style={{ flex: 1 }}>{task}</span>
                <span style={{ fontFamily: "Consolas,monospace" }}>{time}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ ...whole, opacity: 1 - picked }}>
          <Pointer
            t={t}
            clicks={[send, choice]}
            via={[
              [send - 0.91, 1760, 1150],
              [send - 0.1, 1549, 560],
              [send + 0.17, 1549, 560],
              [send + 0.91, 1319, 862],
              [choice - 1.28, 1319, 862],
              [choice - 0.15, 660 + 460 * s.selected, 679],
              [choice + 0.28, 660 + 460 * s.selected, 679],
            ]}
          />
        </div>
      </div>
      <div
        style={{
          ...whole,
          ...ctr,
          flexDirection: "column",
          opacity: end,
          ...pose(0, 55 * (1 - end)),
        }}
      >
        {brand}
        <div
          style={{
            marginTop: 41,
            fontSize: 72,
            fontWeight: 550,
            ...fadeUp(t, finish + 0.38),
          }}
        >
          {copy.tagline}
        </div>
      </div>
    </AbsoluteFill>
  );
}
function Root() {
  return (
    <>
      {Object.keys(s.languages).map((lang) => (
        <Composition
          key={lang}
          id={"Demo-" + lang}
          component={Movie}
          width={s.width}
          height={s.height}
          fps={s.fps}
          durationInFrames={Math.round(s.fps * s.seconds)}
          defaultProps={{ lang }}
        />
      ))}
    </>
  );
}
registerRoot(Root);
