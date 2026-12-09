import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AmbientNoiseGrid } from "./components/AmbientNoiseGrid";
import { VaultLoader } from "./components/VaultLoader";
import { usePitchDeck } from "./hooks/usePitchDeck";
import { urlFor } from "./lib/sanity";
import type {
  BioSectionData,
  BudgetSectionData,
  ConceptSectionData,
  ContactItem,
  CoverSectionData,
  DeckSection,
  JourneySectionData,
  PrevisDetailSectionData,
  PrevisSectionData,
  SpatialSectionData,
  SummarySectionData,
  TechnicalSectionData,
} from "./types/deck";

const pad = (n: number) => String(n).padStart(2, "0");
const slideId = (n: number) => `slide-${pad(n)}`;

const DEFAULT_LABELS: Record<DeckSection["_type"], string> = {
  coverSection: "Cover",
  summarySection: "Summary",
  conceptSection: "Concept",
  journeySection: "Journey",
  previsSection: "Previs",
  previsDetailSection: "Previs Detail",
  spatialSection: "Spatial",
  technicalSection: "Technical",
  budgetSection: "Budget",
  bioSection: "Bio",
};

/* ---------- color & contact helpers ---------- */

function normalizeHex(input?: string, fallback = "#060709"): string {
  if (!input) return fallback;
  const trimmed = input.trim();
  const match = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (!match) return fallback;
  const hex = match[1];
  if (hex.length === 3) {
    return (
      "#" +
      hex
        .split("")
        .map((c) => c + c)
        .join("")
        .toLowerCase()
    );
  }
  return `#${hex.toLowerCase()}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function liftHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const mix = (c: number) => Math.min(255, Math.round(c + (255 - c) * amount));
  return `#${[mix(r), mix(g), mix(b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveContactAction(item: ContactItem): {
  mode: "copy" | "link";
  href?: string;
} {
  const label = (item.label || "").trim().toLowerCase();
  const raw = (item.value || "").trim();

  const isEmail =
    label.includes("email") ||
    label.includes("mail") ||
    (!raw.startsWith("@") && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw));

  const isPhone =
    label.includes("phone") ||
    label.includes("tel") ||
    label.includes("mobile") ||
    label.includes("whatsapp") ||
    (/^\+?[\d\s().-]{7,}$/.test(raw) && !raw.includes("."));

  if (isEmail || isPhone) {
    return { mode: "copy" };
  }

  if (item.url) {
    const u = item.url.trim();
    return {
      mode: "link",
      href: /^https?:\/\//i.test(u) ? u : `https://${u}`,
    };
  }

  if (/^https?:\/\//i.test(raw)) {
    return { mode: "link", href: raw };
  }

  if (raw.startsWith("@")) {
    const handle = raw.slice(1);
    if (label.includes("insta")) return { mode: "link", href: `https://instagram.com/${handle}` };
    if (label.includes("twitter") || label === "x")
      return { mode: "link", href: `https://x.com/${handle}` };
    if (label.includes("vimeo")) return { mode: "link", href: `https://vimeo.com/${handle}` };
    if (label.includes("tiktok")) return { mode: "link", href: `https://tiktok.com/@${handle}` };
    if (label.includes("youtube")) return { mode: "link", href: `https://youtube.com/@${handle}` };
    if (label.includes("github")) return { mode: "link", href: `https://github.com/${handle}` };
    if (label.includes("linkedin"))
      return { mode: "link", href: `https://linkedin.com/in/${handle}` };
    return { mode: "link", href: `https://instagram.com/${handle}` };
  }

  return { mode: "link", href: `https://${raw}` };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    return true;
  } catch {
    return false;
  }
}

/* ---------- primitives ---------- */

function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[12px] md:text-[15px] tracking-[0.14em] uppercase ${className}`}>
      {children}
    </span>
  );
}

function Cross({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      className={`cross-mark absolute ${className}`}
      aria-hidden
    >
      <path d="M10 2v16M2 10h16" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
    </svg>
  );
}

function Slide({
  n,
  total,
  label,
  footerLeft,
  footerRight,
  children,
  footer,
  noLabel,
  noLine,
}: {
  n: number;
  total: number;
  label: string;
  footerLeft: string;
  footerRight: string;
  children: ReactNode;
  footer?: boolean;
  noLabel?: boolean;
  noLine?: boolean;
}) {
  return (
    <section id={slideId(n)} className="slide-wrap">
      <div className="slide flex flex-col">
        {n > 1 && !noLabel && (
          <Mono className="block px-5 pt-8 pb-2 text-[14px] text-accent md:absolute md:left-[72px] md:top-[30px] md:z-10 md:p-0 md:text-[20px]">
            {pad(n)} // {label}
          </Mono>
        )}
        <div className="relative min-h-0 flex-1">{children}</div>
        {n < total && !noLine && (
          <div className="no-print absolute inset-x-5 bottom-0 h-px bg-line md:inset-x-[72px]" />
        )}
        {footer && (
          <footer className="flex shrink-0 flex-col items-center justify-between gap-1.5 border-t border-line px-5 py-5 text-center md:h-[60px] md:flex-row md:border-t-0 md:px-[72px] md:py-0 md:text-left">
            <Mono className="text-white/35">{footerLeft}</Mono>
            <Mono className="text-white/35">{footerRight}</Mono>
          </footer>
        )}
      </div>
    </section>
  );
}

function Media({
  label,
  spec,
  src,
  className = "",
  interactive = true,
}: {
  label: string;
  spec: string;
  src?: string;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`slot relative overflow-hidden border border-line ${interactive ? "tactile" : ""} ${className}`}
    >
      {src && <img src={src} alt={label} className="absolute inset-0 h-full w-full object-cover" />}
      <Cross className="left-2 top-2" />
      <Cross className="bottom-2 right-2" />
      {!src && (
        <div className="absolute inset-0 flex flex-col items-start justify-end gap-1 p-4 md:p-6">
          <Mono className="text-accent">{label}</Mono>
          <Mono className="text-[11px] md:text-[13px] text-white/45">{spec}</Mono>
        </div>
      )}
    </div>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3 md:mb-5 md:gap-4">
      <span className="h-px w-8 bg-accent md:w-10" />
      <Mono className="text-white/55">{children}</Mono>
    </div>
  );
}

function H({
  children,
  size = 76,
  mobileSize = 34,
}: {
  children: ReactNode;
  size?: number;
  mobileSize?: number;
}) {
  return (
    <h2
      className="slide-h font-light leading-[1.06] tracking-[-0.03em] md:leading-[1.03]"
      style={{ "--h-desk": `${size}px`, "--h-mob": `${mobileSize}px` } as CSSProperties}
    >
      {children}
    </h2>
  );
}

function Table({ rows, head }: { rows: string[][]; head?: string[] }) {
  return (
    <table className="w-full border-collapse text-left">
      {head && (
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className="border-b border-white/30 py-2.5 pr-4 font-normal md:py-3 md:pr-6">
                <Mono className="text-white/50">{h}</Mono>
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-line transition-colors hover:bg-white/[0.02]">
            {r.map((c, j) => (
              <td
                key={j}
                className={`py-3 pr-4 align-top md:py-[15px] md:pr-6 ${
                  j === 0
                    ? "font-mono text-[12px] uppercase tracking-[0.14em] text-accent md:text-[15px]"
                    : "text-[16px] text-white/85 md:text-[22px]"
                }`}
              >
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function QR({
  size = 144,
  src,
  bgColor = "#060709",
}: {
  size?: number;
  src?: string;
  bgColor?: string;
}) {
  if (src) {
    return (
      <div className="bg-paper p-2.5 md:p-3">
        <img
          src={src}
          alt="QR Code"
          width={size}
          height={size}
          className="block h-[108px] w-[108px] object-contain md:h-[140px] md:w-[140px]"
        />
      </div>
    );
  }
  const N = 21;
  const cells: ReactNode[] = [];
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let on = false;
      if (finder(x, y)) {
        const lx = x % 14 > 6 ? x - 14 : x;
        const ly = y > 13 ? y - 14 : y;
        on =
          lx === 0 ||
          lx === 6 ||
          ly === 0 ||
          ly === 6 ||
          (lx > 1 && lx < 5 && ly > 1 && ly < 5);
      } else on = ((x * 7 + y * 13 + x * y) % 5) % 2 === 0;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  return (
    <div className="bg-paper p-2.5 md:p-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${N} ${N}`}
        fill={bgColor}
        shapeRendering="crispEdges"
        className="h-[108px] w-[108px] md:h-[140px] md:w-[140px]"
      >
        {cells}
      </svg>
    </div>
  );
}

/* ---------- slides ---------- */

function Cover({ data, bgColor }: { data: CoverSectionData; bgColor: string }) {
  return (
    <div className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-10 pt-6 md:block md:h-full md:min-h-0 md:p-0">
      <Media
        label="MEDIA SLOT 01 — HERO PREVIS (FULL BLEED)"
        spec="3840 × 2160 · 16:9 · JPG/PNG"
        src={urlFor(data.heroImage, 2560)}
        interactive={false}
        className="absolute inset-0 border-0"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to top, ${bgColor} 0%, ${hexToRgba(bgColor, 0.68)} 55%, ${hexToRgba(bgColor, 0.25)} 100%)`,
        }}
      />

      {/* Top Metadata Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 md:absolute md:inset-x-[72px] md:top-[40px]">
        <Mono className="text-white/75">{data.artistName}</Mono>
        <Mono className="text-white/75">{data.proposalTag}</Mono>
      </div>

      {/* Main Title Block */}
      <div className="relative z-10 my-auto py-12 md:absolute md:inset-x-[72px] md:top-1/2 md:my-0 md:-translate-y-1/2 md:py-0">
        <div className="mb-5 flex flex-wrap gap-2 md:mb-8 md:gap-4">
          {data.badges?.map((t) => (
            <span
              key={t}
              className="tactile border border-white/30 px-3 py-1.5 backdrop-blur-sm md:px-4 md:py-2"
            >
              <Mono className="text-white/80">{t}</Mono>
            </span>
          ))}
        </div>
        <h1 className="break-words text-[52px] font-light leading-[0.94] tracking-[-0.04em] sm:text-[76px] md:text-[210px] md:leading-[0.9] md:tracking-[-0.05em]">
          {data.title}
        </h1>
        <p className="mt-5 max-w-[980px] text-[18px] font-light leading-snug text-white/85 sm:text-[22px] md:mt-9 md:text-[32px]">
          {data.logline}
        </p>
      </div>

      {/* Corner Index & Coordinates */}
      <div className="relative z-10 text-left md:absolute md:bottom-[72px] md:right-[72px] md:text-right">
        <Mono className="block text-accent">{data.coverIndexLabel}</Mono>
        <Mono className="block text-white/50">{data.coordinates}</Mono>
      </div>
    </div>
  );
}

function Summary({ data }: { data: SummarySectionData }) {
  return (
    <div className="flex flex-col gap-10 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:gap-0 md:px-[72px] md:pb-[56px] md:pt-[96px]">
      <div className="flex flex-col md:col-span-5 md:pr-[64px]">
        <Tag>{data.overviewTag}</Tag>
        <H size={64} mobileSize={32}>
          {data.headline}
        </H>
        <p className="mt-5 text-[16px] font-light leading-[1.58] text-white/75 md:mt-8 md:text-[23px] md:leading-[1.52]">
          {data.overviewBody}
        </p>
      </div>
      <div className="flex flex-col md:col-span-7">
        <Tag>{data.specsTag}</Tag>
        <div className="grid flex-1 grid-cols-1 border-l border-t border-line sm:grid-cols-2">
          {data.specs?.map((s, i) => (
            <div
              key={`${s.label}-${i}`}
              className="tactile flex flex-col justify-between gap-3 border-b border-r border-line p-5 md:gap-0 md:p-7"
            >
              <Mono className="text-white/45">
                {pad(i + 1)} · {s.label}
              </Mono>
              <div className="text-[24px] font-light leading-tight tracking-[-0.02em] md:text-[38px]">
                {s.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Concept({ data }: { data: ConceptSectionData }) {
  return (
    <div className="flex flex-col gap-10 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:px-[72px] md:pb-[56px] md:pt-[96px]">
      <div className="flex flex-col justify-between gap-6 md:col-span-6 md:gap-0 md:pr-[72px]">
        <div>
          <H size={76} mobileSize={36}>
            {data.headline}
          </H>
        </div>
        <div className="border-t border-line pt-4 md:pt-6">
          <Mono className="text-white/50">{data.statementAttribution}</Mono>
        </div>
      </div>
      <div className="flex flex-col gap-8 border-t border-line pt-8 md:col-span-6 md:grid md:grid-cols-2 md:gap-x-12 md:border-l md:border-t-0 md:pl-[56px] md:pt-0">
        <div>
          <Tag>{data.statementTag}</Tag>
          {data.statementParagraphs?.map((p, i) => (
            <p
              key={i}
              className={`${i > 0 ? "mt-5 md:mt-6" : ""} text-[16px] font-light leading-[1.6] text-white/75 md:text-[21px] md:leading-[1.55]`}
            >
              {p}
            </p>
          ))}
        </div>
        <div>
          <Tag>{data.frameworkTag}</Tag>
          {data.frameworkItems?.map((item, i) => (
            <div key={`${item.code}-${i}`} className="tactile border-t border-line px-2 py-4 md:px-3">
              <Mono className="text-accent">
                {item.code} // {item.title}
              </Mono>
              <p className="mt-1.5 text-[16px] font-light text-white/80 md:mt-2 md:text-[20px]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Journey({ data, bgColor }: { data: JourneySectionData; bgColor: string }) {
  return (
    <div className="flex flex-col px-5 pb-12 pt-4 md:h-full md:px-[72px] md:pb-[56px] md:pt-[96px]">
      <div className="mb-6 flex flex-col gap-2 md:mb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <Tag>{data.tag}</Tag>
          <H size={64} mobileSize={32}>
            {data.headline}
          </H>
        </div>
        <Mono className="text-white/45">{data.dwellNote}</Mono>
      </div>
      <div className="relative grid grid-cols-1 border-l border-t border-line sm:grid-cols-2 md:flex-1 md:grid-cols-4">
        {data.steps?.map((step, i) => (
          <div
            key={`${step.title}-${i}`}
            className="tactile relative flex flex-col border-b border-r border-line p-5 md:p-7"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[44px] font-light leading-none text-accent md:text-[64px]">
                {pad(i + 1)}
              </span>
              <Mono className="text-white/45">T+{step.timestamp}</Mono>
            </div>
            <Media
              label={`MEDIA SLOT 02.${i + 1} — STORYBOARD`}
              spec="800 × 600 · 4:3"
              src={urlFor(step.image, 1200)}
              interactive={false}
              className="my-4 h-[180px] w-full md:my-6 md:h-[220px]"
            />
            <div className="text-[24px] font-light tracking-[-0.02em] md:text-[32px]">
              {step.title}
            </div>
            <p className="mt-2 text-[16px] font-light leading-[1.55] text-white/70 md:mt-2.5 md:text-[19px] md:leading-[1.5]">
              {step.description}
            </p>
            {i < data.steps.length - 1 && (
              <span
                className="absolute -right-[14px] top-[52px] z-10 hidden px-0.5 font-mono text-[22px] text-accent md:inline"
                style={{ backgroundColor: bgColor }}
              >
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Previs({ data, bgColor }: { data: PrevisSectionData; bgColor: string }) {
  const displayUrl = (data.videoUrl || "").replace(/^https?:\/\//, "");
  return (
    <div className="flex flex-col gap-4 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:grid-rows-6 md:gap-5 md:px-[72px] md:pb-[52px] md:pt-[92px]">
      <Media
        label="MEDIA SLOT 03.1 — HERO RENDER"
        spec="2880 × 1620 · Wide room view"
        src={urlFor(data.heroRender, 2400)}
        className="aspect-video w-full md:col-span-7 md:row-span-6 md:aspect-auto"
      />
      <Media
        label="MEDIA SLOT 03.2 — LIGHTING DETAIL"
        spec="1600 × 900 · Light plane close-up"
        src={urlFor(data.lightingDetail, 1600)}
        className="aspect-video w-full md:col-span-5 md:row-span-2 md:aspect-auto"
      />
      <Media
        label="MEDIA SLOT 03.3 — SPEAKER / MATERIAL DETAIL"
        spec="1600 × 900 · Hardware detail"
        src={urlFor(data.materialDetail, 1600)}
        className="aspect-video w-full md:col-span-5 md:row-span-2 md:aspect-auto"
      />
      <div className="tactile flex flex-col items-start justify-between gap-5 border border-accent/50 bg-accent/[0.06] p-5 sm:flex-row sm:items-center md:col-span-5 md:row-span-2 md:gap-6 md:p-6">
        <div className="min-w-0 flex-1">
          <Mono className="text-accent">{data.videoTag}</Mono>
          <div className="mt-2 text-[22px] font-light leading-tight md:mt-2.5 md:text-[29px]">
            {data.videoTitle}
          </div>
          {data.videoUrl && (
            <a
              href={data.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block truncate font-mono text-[14px] text-accent underline underline-offset-4 md:mt-2.5 md:text-[17px]"
            >
              {displayUrl}
            </a>
          )}
          {data.videoPassword && (
            <Mono className="mt-1.5 block text-[11px] text-white/40 md:text-[12px]">
              {data.videoPassword}
            </Mono>
          )}
        </div>
        <div className="shrink-0 text-center">
          <QR size={140} src={urlFor(data.qrImage, 400)} bgColor={bgColor} />
          <Mono className="mt-1.5 block text-[10px] text-white/50 md:text-[11px]">
            {data.qrImage ? "Scan QR" : "Scan · placeholder QR"}
          </Mono>
        </div>
      </div>
    </div>
  );
}

function PrevisDetail({ data }: { data: PrevisDetailSectionData }) {
  return (
    <div className="flex flex-col gap-4 px-5 pb-12 pt-8 md:grid md:h-full md:grid-cols-12 md:grid-rows-2 md:gap-5 md:px-[72px] md:pb-[56px] md:pt-[76px]">
      <Media
        label="MEDIA SLOT 03.4 — INSTALLATION OVERVIEW"
        spec="2880 × 1620 · Elevated room view"
        src={urlFor(data.overviewImage, 2400)}
        className="aspect-video w-full md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1 md:aspect-auto"
      />
      {data.detailImages?.map((item, i) => (
        <Media
          key={`${item.label}-${i}`}
          label={`MEDIA SLOT ${item.label}`}
          spec={item.spec}
          src={urlFor(item.image, 1200)}
          className="aspect-video w-full md:col-span-3 md:aspect-auto"
        />
      ))}
    </div>
  );
}

function FloorPlanSvg({ bgColor }: { bgColor: string }) {
  return (
    <svg viewBox="0 0 800 520" className="absolute inset-0 h-full w-full" fill="none">
      <g stroke="rgba(255,255,255,0.08)">
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M${i * 50} 0V520`} />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <path key={i} d={`M0 ${i * 50}H800`} />
        ))}
      </g>
      <rect x="100" y="80" width="560" height="360" stroke="#F4F4F2" strokeWidth="2" />
      <rect x="260" y="180" width="240" height="160" stroke="#B8A9E8" strokeDasharray="6 6" />
      {[
        [100, 80],
        [380, 80],
        [660, 80],
        [100, 440],
        [380, 440],
        [660, 440],
        [100, 260],
        [660, 260],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill="#B8A9E8" />
      ))}
      <path d="M100 440v-20" stroke={bgColor} strokeWidth="6" />
      <path
        d="M100 500H660M100 490v20M660 490v20M700 80V440M690 80h20M690 440h20"
        stroke="rgba(255,255,255,0.5)"
      />
      <text x="380" y="496" fill="#B8A9E8" fontSize="14" textAnchor="middle" fontFamily="JetBrains Mono">
        8000 mm
      </text>
      <text
        x="730"
        y="268"
        fill="#B8A9E8"
        fontSize="14"
        fontFamily="JetBrains Mono"
        transform="rotate(90 730 268)"
        textAnchor="middle"
      >
        6000 mm
      </text>
      <text
        x="380"
        y="266"
        fill="rgba(255,255,255,0.6)"
        fontSize="13"
        textAnchor="middle"
        fontFamily="JetBrains Mono"
      >
        INTERACTION ZONE
      </text>
    </svg>
  );
}

function Spatial({ data, bgColor }: { data: SpatialSectionData; bgColor: string }) {
  const floorPlanUrl = urlFor(data.floorPlanImage, 2000);
  return (
    <div className="flex flex-col gap-8 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:gap-0 md:px-[72px] md:pb-[52px] md:pt-[92px]">
      <div className="flex flex-col gap-4 md:col-span-8 md:gap-5 md:pr-10">
        <div className="slot tactile relative aspect-[800/520] w-full overflow-hidden border border-line md:aspect-auto md:flex-[1.6]">
          {floorPlanUrl ? (
            <img
              src={floorPlanUrl}
              alt="Floor plan"
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <>
              <FloorPlanSvg bgColor={bgColor} />
              <div className="absolute left-3.5 top-3.5 flex flex-col gap-0.5 md:left-5 md:top-5 md:gap-1">
                <Mono className="text-accent">DIAGRAM SLOT 04.1 — TOP-DOWN FLOOR PLAN</Mono>
                <Mono className="text-[10px] text-white/45 md:text-[13px]">
                  Scale 1:50 · SVG / PNG · replace artwork
                </Mono>
              </div>
            </>
          )}
        </div>
        <Media
          label="DIAGRAM SLOT 04.2 — ELEVATION / SECTION"
          spec="Scale 1:50 · 2400 × 560 · Side elevation"
          src={urlFor(data.elevationImage, 2000)}
          className="aspect-[24/7] w-full md:aspect-auto md:flex-1"
        />
      </div>
      <aside className="flex flex-col border-t border-line pt-8 md:col-span-4 md:border-l md:border-t-0 md:pl-10 md:pt-0">
        <Tag>{data.requirementsTag}</Tag>
        <Table rows={data.requirements?.map((r) => [r.label, r.value]) || []} />
        <p className="mt-6 text-[15px] font-light leading-snug text-white/55 md:mt-auto md:text-[17px]">
          {data.footnote}
        </p>
      </aside>
    </div>
  );
}

function FlowNode({ title, sub, accent }: { title: string; sub: string; accent?: boolean }) {
  return (
    <div
      className={`tactile flex-1 border p-4 md:p-5 ${accent ? "border-accent bg-accent/[0.07]" : "border-white/25"}`}
    >
      <Mono className={accent ? "text-accent" : "text-white/50"}>{title}</Mono>
      <div className="mt-1.5 text-[16px] font-light text-white/85 md:mt-2 md:text-[19px]">
        {sub}
      </div>
    </div>
  );
}

const Arrow = () => (
  <>
    <span className="py-1 text-center font-mono text-[18px] text-accent sm:hidden">↓</span>
    <span className="hidden items-center px-2 font-mono text-[22px] text-accent sm:flex">→</span>
  </>
);

function Technical({ data }: { data: TechnicalSectionData }) {
  const signalUrl = urlFor(data.signalFlowImage, 1600);
  return (
    <div className="flex flex-col gap-8 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:px-[72px] md:pb-[52px] md:pt-[92px]">
      <div className="md:col-span-7 md:pr-12">
        <Tag>{data.hardwareTag}</Tag>
        <Table
          head={["System", "Specification"]}
          rows={data.hardwareRows?.map((r) => [r.system, r.specification]) || []}
        />
      </div>
      <div className="flex flex-col border-t border-line pt-8 md:col-span-5 md:border-l md:border-t-0 md:pl-12 md:pt-0">
        <Tag>{data.signalFlowTag}</Tag>
        <div className="slot tactile relative flex flex-1 flex-col justify-center gap-4 overflow-hidden border border-line p-5 md:gap-6 md:p-8">
          {signalUrl ? (
            <img src={signalUrl} alt="System signal flow" className="h-full w-full object-contain" />
          ) : (
            <>
              <Mono className="text-[11px] text-white/45 md:absolute md:left-6 md:top-5 md:text-[13px]">
                DIAGRAM SLOT 05 — SIGNAL FLOW · SVG / PNG
              </Mono>
              <div className="mt-2 flex flex-col items-stretch sm:flex-row md:mt-6">
                <FlowNode title="Input" sub="Depth cams" />
                <Arrow />
                <FlowNode title="Compute" sub="Tracking + Gen." accent />
              </div>
              <div className="flex justify-center font-mono text-accent sm:justify-end sm:pr-[84px]">
                ↓
              </div>
              <div className="flex flex-col items-stretch sm:flex-row">
                <FlowNode title="Output A" sub="Projectors" />
                <Arrow />
                <FlowNode title="Output B" sub="Audio I/O 8ch" />
              </div>
              <Mono className="text-[11px] text-white/40 md:text-[13px]">
                {data.protocolsNote}
              </Mono>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Budget({ data }: { data: BudgetSectionData }) {
  const total = data.items?.reduce((a, r) => a + (Number(r.amount) || 0), 0) || 0;
  const fmt = (n: number) => `${data.currencySymbol || "€"} ${n.toLocaleString("en-US")}`;

  return (
    <div className="flex flex-col gap-8 px-5 pb-12 pt-4 md:grid md:h-full md:grid-cols-12 md:px-[72px] md:pb-[56px] md:pt-[96px]">
      <div className="flex flex-col justify-between gap-5 md:col-span-4 md:gap-0 md:pr-12">
        <div>
          <Tag>{data.tag}</Tag>
          <H size={64} mobileSize={32}>
            {data.headline}
          </H>
          <p className="mt-5 text-[16px] font-light leading-relaxed text-white/70 md:mt-7 md:text-[21px]">
            {data.description}
          </p>
        </div>
        <Mono className="text-white/40">{data.currencyNote}</Mono>
      </div>
      <div className="flex flex-col justify-center overflow-x-auto border-t border-line pt-6 md:col-span-8 md:overflow-visible md:border-l md:border-t-0 md:pl-14 md:pt-0">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Item", "Scope", "Amount", "Share"].map((h, i) => (
                <th
                  key={h}
                  className={`border-b border-white/30 py-2.5 pr-3 font-normal md:py-3 md:pr-0 ${i > 1 ? "text-right" : "text-left"}`}
                >
                  <Mono className="text-white/50">{h}</Mono>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items?.map((row, i) => (
              <tr
                key={`${row.item}-${i}`}
                className="border-b border-line transition-colors hover:bg-white/[0.02]"
              >
                <td className="py-4 pr-3 text-[18px] font-light md:py-5 md:pr-0 md:text-[28px]">
                  {row.item}
                </td>
                <td className="py-4 pr-3 text-[14px] font-light text-white/55 md:py-5 md:pr-0 md:text-[20px]">
                  {row.scope}
                </td>
                <td className="whitespace-nowrap py-4 text-right font-mono text-[16px] md:py-5 md:text-[24px]">
                  {fmt(row.amount)}
                </td>
                <td className="py-4 pl-3 text-right font-mono text-[14px] text-white/50 md:py-5 md:pl-0 md:text-[19px]">
                  {total > 0 ? Math.round((row.amount / total) * 100) : 0}%
                </td>
              </tr>
            ))}
            <tr className="border-t border-accent">
              <td
                className="pt-5 font-mono text-[14px] uppercase tracking-[0.14em] text-accent md:pt-7 md:text-[17px]"
                colSpan={2}
              >
                Total
              </td>
              <td className="whitespace-nowrap pt-5 text-right font-mono text-[26px] text-accent md:pt-7 md:text-[40px]">
                {fmt(total)}
              </td>
              <td className="pt-5 pl-3 text-right font-mono text-[14px] text-white/50 md:pt-7 md:pl-0 md:text-[19px]">
                100%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Bio({ data }: { data: BioSectionData }) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (value: string, index: number) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col gap-8 px-5 pb-10 pt-4 md:grid md:h-full md:grid-cols-12 md:px-[72px] md:pb-[44px] md:pt-[92px]">
      <div className="flex flex-col md:col-span-4 md:pr-10">
        <Tag>{data.bioTag}</Tag>
        <Media
          label="MEDIA SLOT 06 — PORTRAIT"
          spec="800 × 800 · 1:1"
          src={urlFor(data.portrait, 800)}
          className="mb-5 h-[160px] w-[160px] md:mb-6 md:h-[220px] md:w-[220px]"
        />
        <div className="text-[30px] font-light leading-none tracking-[-0.02em] md:text-[40px]">
          {data.artistName}
        </div>
        <p className="mt-4 text-[16px] font-light leading-[1.58] text-white/70 md:text-[20px] md:leading-[1.52]">
          {data.bioText}
        </p>
      </div>
      <div className="flex flex-col border-t border-line pt-8 md:col-span-5 md:border-l md:border-t-0 md:px-10 md:pt-0">
        <Tag>{data.worksTag}</Tag>
        <div className="flex flex-1 flex-col gap-4">
          {data.pastWorks?.map((work, i) => (
            <div
              key={`${work.title}-${i}`}
              className="tactile flex flex-col gap-4 border border-line p-3.5 sm:flex-row md:flex-1 md:gap-5"
            >
              <Media
                label={`SLOT 07.${i + 1}`}
                spec="640 × 400"
                src={urlFor(work.image, 800)}
                interactive={false}
                className="aspect-[8/5] w-full shrink-0 sm:w-[170px] md:h-full md:w-auto"
              />
              <div className="flex flex-col justify-center">
                <div className="text-[22px] font-light md:text-[28px]">{work.title}</div>
                <Mono className="mt-1 text-white/55 md:mt-1.5">{work.venue}</Mono>
                <Mono className="mt-1 text-accent">{work.year}</Mono>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col border-t border-line pt-8 md:col-span-3 md:border-l md:border-t-0 md:pl-10 md:pt-0">
        <Tag>{data.contactTag}</Tag>
        <div className="flex flex-col">
          {data.contacts?.map((c, i) => {
            const action = resolveContactAction(c);
            const isCopied = copiedIndex === i;

            if (action.mode === "copy") {
              return (
                <button
                  key={`${c.label}-${i}`}
                  type="button"
                  onClick={() => handleCopy(c.value, i)}
                  title={`Click to copy ${c.label}`}
                  className="tactile group cursor-pointer border-t border-line px-2 py-3.5 text-left md:px-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Mono className="text-white/45">{c.label}</Mono>
                    <Mono
                      className={`text-[11px] transition-opacity ${
                        isCopied
                          ? "text-accent opacity-100"
                          : "text-accent opacity-75 md:opacity-0 md:group-hover:opacity-100"
                      }`}
                    >
                      {isCopied ? "Copied ✓" : "Copy"}
                    </Mono>
                  </div>
                  <div className="mt-1 truncate text-[17px] font-light text-white/90 group-hover:text-white md:text-[20px]">
                    {c.value}
                  </div>
                </button>
              );
            }

            return (
              <a
                key={`${c.label}-${i}`}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${c.label}`}
                className="tactile group block cursor-pointer border-t border-line px-2 py-3.5 text-left md:px-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <Mono className="text-white/45">{c.label}</Mono>
                  <Mono className="text-[12px] text-accent opacity-75 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                    ↗
                  </Mono>
                </div>
                <div className="mt-1 truncate text-[17px] font-light text-white/90 transition-colors group-hover:text-accent md:text-[20px]">
                  {c.value}
                </div>
              </a>
            );
          })}
        </div>
        <div className="mt-8 text-[34px] font-light leading-none tracking-[-0.03em] text-accent md:mt-auto md:text-[46px]">
          {data.closingText}
        </div>
      </div>
    </div>
  );
}

/* ---------- section router & nav ---------- */

function renderSection(section: DeckSection, bgColor: string) {
  switch (section._type) {
    case "coverSection":
      return <Cover data={section} bgColor={bgColor} />;
    case "summarySection":
      return <Summary data={section} />;
    case "conceptSection":
      return <Concept data={section} />;
    case "journeySection":
      return <Journey data={section} bgColor={bgColor} />;
    case "previsSection":
      return <Previs data={section} bgColor={bgColor} />;
    case "previsDetailSection":
      return <PrevisDetail data={section} />;
    case "spatialSection":
      return <Spatial data={section} bgColor={bgColor} />;
    case "technicalSection":
      return <Technical data={section} />;
    case "budgetSection":
      return <Budget data={section} />;
    case "bioSection":
      return <Bio data={section} />;
    default:
      return null;
  }
}

function Nav({ labels, bgColor }: { labels: string[]; bgColor: string }) {
  return (
    <nav
      className="no-print fixed bottom-3 left-1/2 z-50 flex max-w-[calc(100vw-20px)] -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 px-1.5 py-1.5 backdrop-blur-md md:bottom-6 md:max-w-none md:px-2 md:py-2"
      style={{ backgroundColor: hexToRgba(bgColor, 0.88) }}
    >
      <div className="flex items-center gap-0.5 overflow-x-auto px-0.5 md:overflow-visible md:px-1">
        {labels.map((s, i) => (
          <a
            key={`${s}-${i}`}
            href={`#${slideId(i + 1)}`}
            title={s}
            className="shrink-0 rounded-full px-2 py-1 font-mono text-[10px] tracking-wider text-white/55 transition hover:bg-white/10 hover:text-accent md:px-2.5 md:py-1.5 md:text-[11px] md:tracking-widest"
          >
            {pad(i + 1)}
          </a>
        ))}
      </div>
      <button
        onClick={() => window.print()}
        className="ml-0.5 shrink-0 cursor-pointer rounded-full bg-accent px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition hover:brightness-110 md:ml-1 md:px-4 md:py-1.5 md:text-[11px] md:tracking-widest"
        style={{ color: bgColor }}
      >
        <span className="md:hidden">PDF</span>
        <span className="hidden md:inline">Download / Print PDF</span>
      </button>
    </nav>
  );
}

export default function App() {
  const { deck, isReady } = usePitchDeck();
  const bgColor = useMemo(
    () => normalizeHex(deck.backgroundColor, "#060709"),
    [deck.backgroundColor]
  );

  useEffect(() => {
    const fit = () =>
      document.documentElement.style.setProperty("--s", String(window.innerWidth / 1920));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--bg", bgColor);
    root.style.setProperty("--bg-slot", liftHex(bgColor, 0.025));
    root.style.setProperty("--bg-elevated", liftHex(bgColor, 0.035));
  }, [bgColor]);

  useEffect(() => {
    if (deck.title) {
      document.title = deck.title;
    }
  }, [deck.title]);

  const allSlides = useMemo<DeckSection[]>(() => {
    const coverSlide: CoverSectionData = {
      _type: "coverSection",
      _key: "cover",
      navLabel: "Cover",
      artistName: deck.artistName,
      proposalTag: deck.proposalTag,
      badges: deck.badges || [],
      title: deck.title,
      logline: deck.logline,
      coverIndexLabel: deck.coverIndexLabel,
      coordinates: deck.coordinates,
      heroImage: deck.heroImage,
    };

    const slides: DeckSection[] = [coverSlide, ...(deck.sections || [])];

    if (deck.includeBio !== false) {
      const bioSlide: BioSectionData = {
        _type: "bioSection",
        _key: "bio",
        navLabel: "Bio",
        bioTag: deck.bioTag,
        portrait: deck.portrait,
        artistName: deck.bioArtistName,
        bioText: deck.bioText,
        worksTag: deck.worksTag,
        pastWorks: deck.pastWorks || [],
        contactTag: deck.contactTag,
        contacts: deck.contacts || [],
        closingText: deck.closingText,
      };
      slides.push(bioSlide);
    }

    return slides;
  }, [deck]);

  const labels = allSlides.map((s) => s.navLabel || DEFAULT_LABELS[s._type] || "Slide");

  return (
    <>
      <VaultLoader title={deck.title} isReady={isReady} bgColor={bgColor} />
      <AmbientNoiseGrid />
      <main className="relative z-10 pb-16 md:pb-0">
        {allSlides.map((section, idx) => {
          const n = idx + 1;
          const isLast = n === allSlides.length;
          return (
            <Slide
              key={section._key || idx}
              n={n}
              total={allSlides.length}
              label={labels[idx]}
              footerLeft={deck.footerLeft}
              footerRight={deck.footerRight}
              footer={isLast}
              noLabel={section._type === "previsDetailSection"}
              noLine={section._type === "previsSection"}
            >
              {renderSection(section, bgColor)}
            </Slide>
          );
        })}
        <Nav labels={labels} bgColor={bgColor} />
      </main>
    </>
  );
}
