import { useEffect, useState } from "react";

interface VaultLoaderProps {
  title?: string;
  isReady: boolean;
  bgColor?: string;
}

export function VaultLoader({
  title = "PITCH DECK",
  isReady,
  bgColor = "#060709",
}: VaultLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"locking" | "unlocked" | "opening" | "done">("locking");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setPhase("done");
      return;
    }

    const start = performance.now();
    const minDuration = 1440;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / minDuration);
      const eased = 1 - Math.pow(1 - ratio, 2.4);
      const target = isReady ? Math.round(eased * 100) : Math.min(92, Math.round(eased * 92));
      setProgress(target);

      if (ratio >= 1 && isReady) {
        setProgress(100);
        setPhase("unlocked");
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isReady]);

  useEffect(() => {
    if (phase === "unlocked") {
      const t1 = window.setTimeout(() => setPhase("opening"), 480);
      return () => window.clearTimeout(t1);
    }
    if (phase === "opening") {
      const t2 = window.setTimeout(() => setPhase("done"), 1840);
      return () => window.clearTimeout(t2);
    }
  }, [phase]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";
  const isUnlocked = phase === "unlocked" || isOpening;

  return (
    <div
      aria-hidden
      className="no-print pointer-events-none fixed inset-0 z-[100] overflow-hidden select-none"
    >
      {/* Top Vault Shutter Plate */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 border-b"
        style={{
          backgroundColor: bgColor,
          borderColor: isUnlocked ? "rgba(184, 169, 232, 0.55)" : "rgba(255, 255, 255, 0.14)",
          transform: isOpening ? "translateY(-102%)" : "translateY(0%)",
          transition:
            "transform 1720ms cubic-bezier(0.76, 0, 0.24, 1), border-color 440ms ease-out",
          boxShadow: isOpening ? "0 20px 60px rgba(0,0,0,0.95)" : "none",
        }}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />
        <div className="absolute left-4 top-5 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 md:left-8 md:top-7 md:gap-3 md:text-[11px] md:tracking-[0.2em]">
          <span className="text-accent">+</span>
          <span>ARCHIVE // DOSSIER</span>
        </div>
        <div className="absolute right-4 top-5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 md:right-8 md:top-7 md:text-[11px] md:tracking-[0.2em]">
          <span>SYS.2026</span>
          <span className="ml-2 text-accent md:ml-3">+</span>
        </div>
      </div>

      {/* Bottom Vault Shutter Plate */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 border-t"
        style={{
          backgroundColor: bgColor,
          borderColor: isUnlocked ? "rgba(184, 169, 232, 0.55)" : "rgba(255, 255, 255, 0.14)",
          transform: isOpening ? "translateY(102%)" : "translateY(0%)",
          transition:
            "transform 1720ms cubic-bezier(0.76, 0, 0.24, 1), border-color 440ms ease-out",
          boxShadow: isOpening ? "0 -20px 60px rgba(0,0,0,0.95)" : "none",
        }}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />
        <div className="absolute bottom-5 left-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 md:bottom-7 md:left-8 md:gap-3 md:text-[11px] md:tracking-[0.2em]">
          <span className="text-accent">+</span>
          <span className="max-w-[44vw] truncate md:max-w-[50vw]">{title}</span>
        </div>
        <div className="absolute bottom-5 right-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 md:bottom-7 md:right-8 md:text-[11px] md:tracking-[0.2em]">
          <span>{isUnlocked ? "ACCESS GRANTED" : "CALIBRATING"}</span>
          <span className="ml-2 text-accent md:ml-3">+</span>
        </div>
      </div>

      {/* Exact Viewport-Centered Precision Vault Lock Reticle */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: isOpening ? 0 : 1,
          transform: isOpening ? "scale(0.92)" : "scale(1)",
          transition: "opacity 520ms ease-out, transform 640ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="relative flex h-[132px] w-[132px] items-center justify-center md:h-[148px] md:w-[148px]">
          <svg viewBox="0 0 148 148" className="absolute inset-0 h-full w-full" fill="none">
            <circle
              cx="74"
              cy="74"
              r="70"
              stroke={isUnlocked ? "rgba(184, 169, 232, 0.65)" : "rgba(255, 255, 255, 0.16)"}
              strokeWidth="1"
            />
            <path
              d="M74 0v10M74 138v10M0 74h10M138 74h10"
              stroke={isUnlocked ? "#B8A9E8" : "rgba(255, 255, 255, 0.4)"}
              strokeWidth="1"
            />
          </svg>

          <svg
            viewBox="0 0 148 148"
            className="absolute inset-0 h-full w-full"
            fill="none"
            style={{
              transform: `rotate(${isUnlocked ? 0 : -135 + progress * 1.35}deg)`,
              transition: "transform 560ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <circle
              cx="74"
              cy="74"
              r="54"
              stroke={isUnlocked ? "#B8A9E8" : "rgba(184, 169, 232, 0.45)"}
              strokeWidth="1.25"
              strokeDasharray="24 12 4 12"
            />
          </svg>

          <svg
            viewBox="0 0 148 148"
            className="absolute inset-0 h-full w-full"
            fill="none"
            style={{
              transform: `rotate(${isUnlocked ? 0 : 90 - progress * 0.9}deg)`,
              transition: "transform 560ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <circle
              cx="74"
              cy="74"
              r="38"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
          </svg>

          <div
            className="relative z-10 flex flex-col items-center px-3 py-1"
            style={{ backgroundColor: bgColor }}
          >
            <span className="font-mono text-[16px] font-light tracking-[0.18em] text-accent md:text-[18px]">
              {String(progress).padStart(3, "0")}
            </span>
          </div>

          <div
            className="absolute left-1/2 top-full mt-4 -translate-x-1/2 whitespace-nowrap px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.26em] text-white/55"
            style={{ backgroundColor: bgColor }}
          >
            {isUnlocked ? "UNSEALED" : "INITIALIZING FIELD"}
          </div>
        </div>
      </div>
    </div>
  );
}
