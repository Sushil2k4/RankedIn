import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

import type { render } from "./renderer";
import "./scene.css";

const captions = ["Skill layers", "Candidate network", "Ranked profiles"];
export default function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enabled, enable] = useState(
    () =>
      !matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)")
        .matches,
  );
  const [unavailable, fail] = useState(false);
  const engine = useRef<ReturnType<typeof render>>(undefined);
  const [live, setLive] = useState(false);
  const [mode, setMode] = useState(0);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const controls = useRef({ paused, mode });
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setPaused(media.matches);
    media.addEventListener("change", motion);
    import("./renderer")
      .then(({ render }) => {
        if (!active) return;
        engine.current = render(canvas.current!, controls.current, (ok) => {
          setLive(ok);
          fail(!ok);
        });
        if (!engine.current) fail(true);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
      media.removeEventListener("change", motion);
      engine.current?.dispose();
    };
  }, [enabled]);
  useEffect(() => {
    Object.assign(controls.current, { paused, mode });
    engine.current?.sync();
  }, [paused, mode]);
  return (
    <>
      <div className="sculpture" aria-hidden="true">
        {!live && (
          <img
            alt=""
            width="1100"
            height="1100"
            src="/layers-1100.webp"
            srcSet="/layers-640.webp 640w, /layers-1100.webp 1100w"
            sizes="(max-width: 900px) 100vw, 54vw"
          />
        )}
        <canvas ref={canvas} style={{ opacity: live ? 1 : 0 }} />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="scene-controls">
        <span className="tag" aria-live="polite">
          <b>Fig. 0{live ? mode + 1 : 1}</b> &nbsp; / &nbsp;{" "}
          {captions[live ? mode : 0]}
        </span>
        {!enabled && (
          <button
            className="link"
            onClick={() => {
              setPaused(false);
              enable(true);
            }}
          >
            <Play size={14} />
            Play 3D
          </button>
        )}
        {!live && enabled && (
          <span role="status">
            {unavailable ? "Static view" : "Loading 3D…"}
          </span>
        )}
        {live && (
          <>
            <button
              className="icon"
              aria-label="Previous visualization"
              onClick={() => setMode((mode + 2) % 3)}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              className="icon"
              aria-label={paused ? "Play animation" : "Pause animation"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              className="icon"
              aria-label="Next visualization"
              onClick={() => setMode((mode + 1) % 3)}
            >
              <ArrowRight size={16} />
            </button>
          </>
        )}
      </div>
    </>
  );
}
