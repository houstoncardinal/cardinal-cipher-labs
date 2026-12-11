// Mounts a Three.js scene after hydration, only when it scrolls into view, the device supports
// WebGL and the visitor hasn't asked for reduced motion. Until then (and in the pre-rendered HTML)
// the `fallback` artwork shows, so the page never depends on 3D. Scenes pause when off screen.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SceneHandle = { dispose: () => void; setActive: (on: boolean) => void };
export type SceneModule = { mount: (host: HTMLDivElement, opts: { mobile: boolean }) => SceneHandle };

function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Scene3D({ load, fallback, className }: { load: () => Promise<SceneModule>; fallback?: ReactNode; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !webglOk()) return;
    let handle: SceneHandle | null = null;
    let cancelled = false;
    let loading = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !handle && !loading) {
          loading = true;
          load()
            .then((m) => {
              if (cancelled || !host.current) return;
              handle = m.mount(host.current, { mobile: window.innerWidth < 768 });
              setLive(true);
            })
            .catch(() => undefined);
        }
        handle?.setActive(e.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      handle?.dispose();
    };
  }, [load]);

  return (
    <div className={cn("relative", className)} aria-hidden>
      <div className={cn("absolute inset-0 transition-opacity duration-1000", live ? "opacity-0" : "opacity-100")}>{fallback}</div>
      <div ref={host} className={cn("absolute inset-0 transition-opacity duration-1000 [&>canvas]:!h-full [&>canvas]:!w-full", live ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
