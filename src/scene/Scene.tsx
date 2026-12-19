import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { poster } from "./field";
import type { render } from "./renderer";
import "./scene.css";

const captions = ["Skill layers", "Candidate network", "Ranked profiles"];
export default function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof render>>(undefined);
  const [live, setLive] = useState(false);
  const [mode, setMode] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const controls = useRef({ paused, mode });
  useEffect(() => {
    poster(still.current!);
    let active = true;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setPaused(media.matches);
    media.addEventListener("change", motion);
    import("./renderer")
      .then(({ render }) => {
        if (active) engine.current = render(canvas.current!, controls.current, setLive);
      })
      .catch(() => setLive(false));
    return () => {
      active = false;
      media.removeEventListener("change", motion);
      engine.current?.dispose();
    };
  }, []);
  useEffect(() => {
    Object.assign(controls.current, { paused, mode });
    engine.current?.sync();
  }, [paused, mode]);
  return (
    <>
      <div className="sculpture" aria-hidden="true">
        <canvas ref={still} hidden={live} />
        <canvas ref={canvas} style={{ opacity: live ? 1 : 0 }} />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="scene-controls">
        <span className="tag" aria-live="polite">
          <b>Fig. 0{live ? mode + 1 : 1}</b> &nbsp; / &nbsp; {captions[live ? mode : 0]}
        </span>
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
            <button className="icon" aria-label="Next visualization" onClick={() => setMode((mode + 1) % 3)}>
              <ArrowRight size={16} />
            </button>
          </>
        )}
      </div>
    </>
  );
}
