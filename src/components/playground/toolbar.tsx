import {
  Box,
  Circle,
  CloudRain,
  Cylinder,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { usePlayground } from "@/lib/playground/store";
import { MAX_BODIES, type ShapeKind } from "@/lib/playground/types";
import { cn } from "@/lib/utils";

const SHAPES: { kind: ShapeKind; label: string; shortcut: string; icon: typeof Circle }[] = [
  { kind: "sphere", label: "Sphere", shortcut: "1", icon: Circle },
  { kind: "box", label: "Box", shortcut: "2", icon: Box },
  { kind: "cylinder", label: "Cylinder", shortcut: "3", icon: Cylinder },
];

export function Toolbar() {
  const selectedKind = usePlayground((s) => s.selectedKind);
  const setKind = usePlayground((s) => s.setKind);
  const dropSelected = usePlayground((s) => s.dropSelected);
  const clear = usePlayground((s) => s.clear);
  const loadPreset = usePlayground((s) => s.loadPreset);
  const blast = usePlayground((s) => s.blast);
  const paused = usePlayground((s) => s.paused);
  const togglePaused = usePlayground((s) => s.togglePaused);
  const raining = usePlayground((s) => s.raining);
  const toggleRain = usePlayground((s) => s.toggleRain);
  const gravity = usePlayground((s) => s.gravity);
  const setGravity = usePlayground((s) => s.setGravity);
  const restitution = usePlayground((s) => s.restitution);
  const setRestitution = usePlayground((s) => s.setRestitution);
  const friction = usePlayground((s) => s.friction);
  const setFriction = usePlayground((s) => s.setFriction);
  const size = usePlayground((s) => s.size);
  const setSize = usePlayground((s) => s.setSize);
  const count = usePlayground((s) => s.bodies.length);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      <header className="pointer-events-auto flex items-start justify-between gap-3">
        <div className="rounded-[20px] bg-surface/95 p-3 shadow-[var(--shadow-border)] sm:p-3.5">
          <p className="font-sans text-[11px] font-medium tracking-[0.18em] text-muted uppercase">
            Physics yard
          </p>
          <h1 className="mt-1 font-sans text-xl leading-none font-semibold text-fg text-balance sm:text-2xl">
            Drop Lab
          </h1>
        </div>
        <div className="rounded-[16px] bg-surface/95 px-3 py-2 shadow-[var(--shadow-border)]">
          <p className="font-mono text-xs tracking-wide text-muted uppercase">Bodies</p>
          <p id="body-count" className="font-mono text-lg leading-none font-medium text-fg tabular-nums">
            {count}
            <span className="text-subtle">/{MAX_BODIES}</span>
          </p>
        </div>
      </header>

      <div className="pointer-events-auto mx-auto flex w-full max-w-[920px] flex-col gap-2">
        <div className="rounded-[28px] bg-surface/95 p-2 shadow-[var(--shadow-border)] sm:p-2.5">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {SHAPES.map(({ kind, label, shortcut, icon: Icon }) => (
                <Button
                  key={kind}
                  type="button"
                  size="md"
                  variant={selectedKind === kind ? "primary" : "subtle"}
                  pressed={selectedKind === kind}
                  aria-pressed={selectedKind === kind}
                  aria-label={`Spawn ${label}`}
                  onClick={() => {
                    setKind(kind);
                    dropSelected();
                  }}
                  className="min-w-[44px]"
                >
                  <Icon />
                  <span className="hidden sm:inline">{label}</span>
                  <kbd className="hidden font-mono text-[10px] text-current/60 md:inline">{shortcut}</kbd>
                </Button>
              ))}
            </div>

            <div className="hidden h-8 w-px bg-border lg:block" />

            <div className="flex flex-wrap items-center gap-1.5 lg:ml-auto">
              <Button type="button" size="md" variant="subtle" onClick={() => loadPreset("pyramid")}>
                <Layers />
                <span className="hidden sm:inline">Stack</span>
              </Button>
              <Button
                type="button"
                size="md"
                variant={raining ? "primary" : "subtle"}
                pressed={raining}
                aria-pressed={raining}
                onClick={toggleRain}
              >
                <CloudRain />
                <span className="hidden sm:inline">Rain</span>
              </Button>
              <Button type="button" size="md" variant="subtle" onClick={blast}>
                <Zap />
                <span className="hidden sm:inline">Blast</span>
              </Button>
              <Button
                type="button"
                size="md"
                variant={paused ? "primary" : "subtle"}
                pressed={paused}
                aria-pressed={paused}
                onClick={togglePaused}
                aria-label={paused ? "Resume simulation" : "Pause simulation"}
              >
                {paused ? <Play /> : <Pause />}
                <span className="hidden sm:inline">{paused ? "Resume" : "Pause"}</span>
              </Button>
              <Button type="button" size="md" variant="subtle" onClick={clear} aria-label="Clear world">
                <Trash2 />
                <span className="hidden sm:inline">Clear</span>
              </Button>
              <Button
                type="button"
                size="icon"
                variant="subtle"
                aria-label="Reset camera"
                onClick={() => window.dispatchEvent(new Event("droplab:reset-camera"))}
              >
                <RotateCcw />
              </Button>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-[18px] bg-bg px-3 py-2 sm:grid-cols-4">
            <SliderField
              label="Size"
              value={size}
              display={size.toFixed(2)}
              min={0.4}
              max={1.6}
              step={0.05}
              onChange={setSize}
            />
            <SliderField
              label="Gravity"
              value={gravity}
              display={gravity.toFixed(1)}
              min={0}
              max={24}
              step={0.1}
              onChange={setGravity}
            />
            <SliderField
              label="Bounce"
              value={restitution}
              display={restitution.toFixed(2)}
              min={0}
              max={0.95}
              step={0.01}
              onChange={setRestitution}
            />
            <SliderField
              label="Grip"
              value={friction}
              display={friction.toFixed(2)}
              min={0}
              max={1.2}
              step={0.01}
              onChange={setFriction}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-0.5">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted uppercase">{label}</span>
        <span className="font-mono text-[11px] text-fg tabular-nums">{display}</span>
      </span>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(next) => {
          const [v] = next;
          if (typeof v === "number") onChange(v);
        }}
        aria-label={label}
        className={cn("h-9")}
      />
    </label>
  );
}
