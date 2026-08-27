import { useEffect, useState, type ComponentType } from "react";
import { usePlayground } from "@/lib/playground/store";
import { Toolbar } from "./toolbar";

const canvasWorldPromise =
  typeof window === "undefined" ? null : import("./canvas-world");

export function PlaygroundApp() {
  const hintVisible = usePlayground((s) => s.hintVisible);
  const dismissHint = usePlayground((s) => s.dismissHint);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      const state = usePlayground.getState();
      if (event.code === "Digit1") {
        state.setKind("sphere");
        state.dropSelected();
      } else if (event.code === "Digit2") {
        state.setKind("box");
        state.dropSelected();
      } else if (event.code === "Digit3") {
        state.setKind("cylinder");
        state.dropSelected();
      } else if (event.code === "Space") {
        event.preventDefault();
        state.togglePaused();
      } else if (event.code === "KeyC") {
        state.clear();
      } else if (event.code === "KeyB") {
        state.blast();
      } else if (event.code === "KeyR") {
        state.toggleRain();
      } else if (event.code === "KeyT") {
        state.loadPreset("tower");
      } else if (event.code === "KeyP") {
        state.loadPreset("pyramid");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <CanvasLoader />
      <Toolbar />
      {hintVisible ? <HintCard onDismiss={dismissHint} /> : null}
    </div>
  );
}

function CanvasLoader() {
  const [World, setWorld] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    const pending = canvasWorldPromise ?? import("./canvas-world");
    void pending.then((mod) => {
      if (!cancelled) setWorld(() => mod.CanvasWorld);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!World) {
    return <div className="absolute inset-0 bg-bg" aria-hidden="true" />;
  }

  return <World />;
}

function HintCard({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-24 z-10 hidden justify-center px-4 sm:flex sm:top-28">
      <button
        type="button"
        onClick={onDismiss}
        className="hint-enter pointer-events-auto max-w-[360px] rounded-[20px] bg-surface/95 px-4 py-3 text-left shadow-[var(--shadow-border)]"
      >
        <p className="font-sans text-sm leading-snug text-fg">
          Click the floor to drop. Drag a body to grab it. Right-drag or two-finger drag to orbit.
        </p>
        <p className="mt-1.5 font-mono text-[11px] text-muted">
          1 / 2 / 3 spawn · Space pause · C clear · B blast
        </p>
      </button>
    </div>
  );
}
