import { useEffect, useMemo, type ReactNode } from "react";
import { AmbientNoiseGrid } from "./components/AmbientNoiseGrid";
import { usePitchDeck } from "./hooks/usePitchDeck";
import { urlFor } from "./lib/sanity";
import type {
  BioSectionData,
  BudgetSectionData,
  ConceptSectionData,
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

/* ---------- primitives ---------- */

function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[16px] tracking-[0.14em] uppercase ${className}`}>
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
          <Mono className="absolute left-[72px] top-[16px] z-10 text-[22px] text-accent">
            {pad(n)} // {label}
          </Mono>
        )}
        <div className="relative min-h-0 flex-1">{children}</div>
        {n < total && !noLine && (
          <div className="no-print absolute inset-x-[72px] bottom-0 h-px bg-line" />
        )}
        {footer && (
          <footer className="flex h-[64px] shrink-0 items-center justify-between px-[72px]">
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
        <div className="absolute inset-0 flex flex-col items-start justify-end gap-1 p-6">
          <Mono className="text-accent">{label}</Mono>
          <Mono className="text-[13px] text-white/45">{spec}</Mono>
        </div>
      )}
    </div>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-4">
      <span className="h-px w-10 bg-accent" />
      <Mono className="text-white/55">{children}</Mono>
    </div>
  );
}

function H({ children, size = 84 }: { children: ReactNode; size?: number }) {
  return (
    <h2 className="font-light leading-[1.02] tracking-[-0.03em]" style={{ fontSize: size }}>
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
              <th key={h} className="border-b border-white/30 py-3 pr-6 font-normal">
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
                className={`py-[18px] pr-6 align-top ${
                  j === 0
                    ? "font-mono text-[16px] uppercase tracking-[0.14em] text-accent"
                    : "text-[24px] text-white/85"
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

function QR({ size = 150, src }: { size?: number; src?: string }) {
  if (src) {
    return (
      <div className="bg-paper p-3">
        <img src={src} alt="QR Code" width={size} height={size} className="block object-contain" />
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
    <div className="bg-paper p-3">
      <svg width={size} height={size} viewBox={`0 0 ${N} ${N}`} fill="#0B0C0E" shapeRendering="crispEdges">
        {cells}
      </svg>
    </div>
  );
}

/* ---------- slides ---------- */

function Cover({ data }: { data: CoverSectionData }) {
  return (
    <>
      <Media
        label="MEDIA SLOT 01 — HERO PREVIS (FULL BLEED)"
        spec="3840 × 2160 · 16:9 · JPG/PNG"
        src={urlFor(data.heroImage, 2560)}
        interactive={false}
        className="absolute inset-0 border-0"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/60 to-transparent" />
      <div className="absolute inset-x-[72px] top-[40px] flex items-center justify-between">
        <Mono className="text-white/70">{data.artistName}</Mono>
        <Mono className="text-white/70">{data.proposalTag}</Mono>
      </div>
      <div className="absolute inset-x-[72px] top-1/2 -translate-y-1/2">
        <div className="mb-8 flex gap-4">
          {data.badges?.map((t) => (
            <span key={t} className="tactile border border-white/30 px-4 py-2 backdrop-blur-sm">
              <Mono className="text-white/80">{t}</Mono>
            </span>
          ))}
        </div>
        <h1 className="text-[220px] font-light leading-[0.9] tracking-[-0.05em]">{data.title}</h1>
        <p className="mt-10 max-w-[1000px] text-[34px] font-light leading-snug text-white/85">
          {data.logline}
        </p>
      </div>
      <div className="absolute bottom-[72px] right-[72px] text-right">
        <Mono className="block text-accent">{data.coverIndexLabel}</Mono>
        <Mono className="block text-white/50">{data.coordinates}</Mono>
      </div>
    </>
  );
}

function Summary({ data }: { data: SummarySectionData }) {
  return (
    <div className="grid h-full grid-cols-12 gap-0 px-[72px] py-[56px]">
      <div className="col-span-5 flex flex-col pr-[64px]">
        <Tag>{data.overviewTag}</Tag>
        <H size={72}>{data.headline}</H>
        <p className="mt-10 text-[25px] font-light leading-[1.5] text-white/75">
          {data.overviewBody}
        </p>
      </div>
      <div className="col-span-7 flex flex-col">
        <Tag>{data.specsTag}</Tag>
        <div className="grid flex-1 grid-cols-2 border-l border-t border-line">
          {data.specs?.map((s, i) => (
            <div
              key={`${s.label}-${i}`}
              className="tactile flex flex-col justify-between border-b border-r border-line p-8"
            >
              <Mono className="text-white/45">
                {pad(i + 1)} · {s.label}
              </Mono>
              <div className="text-[44px] font-light leading-tight tracking-[-0.02em]">{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Concept({ data }: { data: ConceptSectionData }) {
  return (
    <div className="grid h-full grid-cols-12 px-[72px] py-[56px]">
      <div className="col-span-6 flex flex-col justify-between pr-[72px]">
        <div>
          <H size={84}>{data.headline}</H>
        </div>
        <div className="border-t border-line pt-6">
          <Mono className="text-white/50">{data.statementAttribution}</Mono>
        </div>
      </div>
      <div className="col-span-6 grid grid-cols-2 gap-x-12 border-l border-line pl-[56px]">
        <div>
          <Tag>{data.statementTag}</Tag>
          {data.statementParagraphs?.map((p, i) => (
            <p
              key={i}
              className={`${i > 0 ? "mt-6" : ""} text-[23px] font-light leading-[1.55] text-white/75`}
            >
              {p}
            </p>
          ))}
        </div>
        <div>
          <Tag>{data.frameworkTag}</Tag>
          {data.frameworkItems?.map((item, i) => (
            <div key={`${item.code}-${i}`} className="tactile border-t border-line px-3 py-5">
              <Mono className="text-accent">
                {item.code} // {item.title}
              </Mono>
              <p className="mt-2 text-[22px] font-light text-white/80">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Journey({ data }: { data: JourneySectionData }) {
  return (
    <div className="flex h-full flex-col px-[72px] py-[56px]">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <Tag>{data.tag}</Tag>
          <H size={72}>{data.headline}</H>
        </div>
        <Mono className="text-white/45">{data.dwellNote}</Mono>
      </div>
      <div className="relative grid flex-1 grid-cols-4 border-l border-t border-line">
        {data.steps?.map((step, i) => (
          <div
            key={`${step.title}-${i}`}
            className="tactile relative flex flex-col border-b border-r border-line p-8"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[72px] font-light leading-none text-accent">
                {pad(i + 1)}
              </span>
              <Mono className="text-white/45">T+{step.timestamp}</Mono>
            </div>
            <Media
              label={`MEDIA SLOT 02.${i + 1} — STORYBOARD`}
              spec="800 × 600 · 4:3"
              src={urlFor(step.image, 1200)}
              interactive={false}
              className="my-8 h-[250px] w-full"
            />
            <div className="text-[36px] font-light tracking-[-0.02em]">{step.title}</div>
            <p className="mt-3 text-[21px] font-light leading-[1.5] text-white/70">
              {step.description}
            </p>
            {i < data.steps.length - 1 && (
              <span className="absolute -right-[14px] top-[56px] z-10 bg-[#0B0C0E] px-0.5 font-mono text-[22px] text-accent">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Previs({ data }: { data: PrevisSectionData }) {
  const displayUrl = (data.videoUrl || "").replace(/^https?:\/\//, "");
  return (
    <div className="grid h-full grid-cols-12 grid-rows-6 gap-5 px-[72px] py-[48px]">
      <Media
        label="MEDIA SLOT 03.1 — HERO RENDER"
        spec="2880 × 1620 · Wide room view"
        src={urlFor(data.heroRender, 2400)}
        className="col-span-7 row-span-6"
      />
      <Media
        label="MEDIA SLOT 03.2 — LIGHTING DETAIL"
        spec="1600 × 900 · Light plane close-up"
        src={urlFor(data.lightingDetail, 1600)}
        className="col-span-5 row-span-2"
      />
      <Media
        label="MEDIA SLOT 03.3 — SPEAKER / MATERIAL DETAIL"
        spec="1600 × 900 · Hardware detail"
        src={urlFor(data.materialDetail, 1600)}
        className="col-span-5 row-span-2"
      />
      <div className="tactile col-span-5 row-span-2 flex items-center justify-between gap-6 border border-accent/50 bg-accent/[0.06] p-7">
        <div className="min-w-0">
          <Mono className="text-accent">{data.videoTag}</Mono>
          <div className="mt-3 text-[32px] font-light leading-tight">{data.videoTitle}</div>
          {data.videoUrl && (
            <a
              href={data.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block truncate font-mono text-[18px] text-accent underline underline-offset-4"
            >
              {displayUrl}
            </a>
          )}
          {data.videoPassword && (
            <Mono className="mt-2 block text-[12px] text-white/40">{data.videoPassword}</Mono>
          )}
        </div>
        <div className="shrink-0 text-center">
          <QR size={150} src={urlFor(data.qrImage, 400)} />
          <Mono className="mt-2 block text-[12px] text-white/50">
            {data.qrImage ? "Scan QR" : "Scan · placeholder QR"}
          </Mono>
        </div>
      </div>
    </div>
  );
}

function PrevisDetail({ data }: { data: PrevisDetailSectionData }) {
  return (
    <div className="grid h-full grid-cols-12 grid-rows-2 gap-5 px-[72px] pb-[56px] pt-[64px]">
      <Media
        label="MEDIA SLOT 03.4 — INSTALLATION OVERVIEW"
        spec="2880 × 1620 · Elevated room view"
        src={urlFor(data.overviewImage, 2400)}
        className="col-span-6 col-start-7 row-span-2 row-start-1"
      />
      {data.detailImages?.map((item, i) => (
        <Media
          key={`${item.label}-${i}`}
          label={`MEDIA SLOT ${item.label}`}
          spec={item.spec}
          src={urlFor(item.image, 1200)}
          className="col-span-3"
        />
      ))}
    </div>
  );
}

function FloorPlanSvg() {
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
      <path d="M100 440v-20" stroke="#0B0C0E" strokeWidth="6" />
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

function Spatial({ data }: { data: SpatialSectionData }) {
  const floorPlanUrl = urlFor(data.floorPlanImage, 2000);
  return (
    <div className="grid h-full grid-cols-12 gap-0 px-[72px] py-[48px]">
      <div className="col-span-8 flex flex-col gap-5 pr-10">
        <div className="slot tactile relative flex-[1.6] overflow-hidden border border-line">
          {floorPlanUrl ? (
            <img src={floorPlanUrl} alt="Floor plan" className="absolute inset-0 h-full w-full object-contain" />
          ) : (
            <>
              <FloorPlanSvg />
              <div className="absolute left-5 top-5 flex flex-col gap-1">
                <Mono className="text-accent">DIAGRAM SLOT 04.1 — TOP-DOWN FLOOR PLAN</Mono>
                <Mono className="text-[13px] text-white/45">Scale 1:50 · SVG / PNG · replace artwork</Mono>
              </div>
            </>
          )}
        </div>
        <Media
          label="DIAGRAM SLOT 04.2 — ELEVATION / SECTION"
          spec="Scale 1:50 · 2400 × 560 · Side elevation"
          src={urlFor(data.elevationImage, 2000)}
          className="flex-1"
        />
      </div>
      <aside className="col-span-4 flex flex-col border-l border-line pl-10">
        <Tag>{data.requirementsTag}</Tag>
        <Table rows={data.requirements?.map((r) => [r.label, r.value]) || []} />
        <p className="mt-auto text-[18px] font-light leading-snug text-white/55">{data.footnote}</p>
      </aside>
    </div>
  );
}

function FlowNode({ title, sub, accent }: { title: string; sub: string; accent?: boolean }) {
  return (
    <div
      className={`tactile flex-1 border p-5 ${accent ? "border-accent bg-accent/[0.07]" : "border-white/25"}`}
    >
      <Mono className={accent ? "text-accent" : "text-white/50"}>{title}</Mono>
      <div className="mt-2 text-[20px] font-light text-white/85">{sub}</div>
    </div>
  );
}

const Arrow = () => <span className="px-2 font-mono text-[22px] text-accent">→</span>;

function Technical({ data }: { data: TechnicalSectionData }) {
  const signalUrl = urlFor(data.signalFlowImage, 1600);
  return (
    <div className="grid h-full grid-cols-12 px-[72px] py-[48px]">
      <div className="col-span-7 pr-12">
        <Tag>{data.hardwareTag}</Tag>
        <Table
          head={["System", "Specification"]}
          rows={data.hardwareRows?.map((r) => [r.system, r.specification]) || []}
        />
      </div>
      <div className="col-span-5 flex flex-col border-l border-line pl-12">
        <Tag>{data.signalFlowTag}</Tag>
        <div className="slot tactile relative flex flex-1 flex-col justify-center gap-6 overflow-hidden border border-line p-8">
          {signalUrl ? (
            <img src={signalUrl} alt="System signal flow" className="h-full w-full object-contain" />
          ) : (
            <>
              <Mono className="absolute left-6 top-5 text-[13px] text-white/45">
                DIAGRAM SLOT 05 — SIGNAL FLOW · SVG / PNG
              </Mono>
              <div className="mt-6 flex items-stretch">
                <FlowNode title="Input" sub="Depth cams" />
                <Arrow />
                <FlowNode title="Compute" sub="Tracking + Gen." accent />
              </div>
              <div className="flex justify-end pr-[84px] font-mono text-accent">↓</div>
              <div className="flex items-stretch">
                <FlowNode title="Output A" sub="Projectors" />
                <Arrow />
                <FlowNode title="Output B" sub="Audio I/O 8ch" />
              </div>
              <Mono className="text-[13px] text-white/40">{data.protocolsNote}</Mono>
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
    <div className="grid h-full grid-cols-12 px-[72px] py-[56px]">
      <div className="col-span-4 flex flex-col justify-between pr-12">
        <div>
          <Tag>{data.tag}</Tag>
          <H size={72}>{data.headline}</H>
          <p className="mt-8 text-[23px] font-light leading-relaxed text-white/70">
            {data.description}
          </p>
        </div>
        <Mono className="text-white/40">{data.currencyNote}</Mono>
      </div>
      <div className="col-span-8 flex flex-col justify-center border-l border-line pl-14">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Item", "Scope", "Amount", "Share"].map((h, i) => (
                <th
                  key={h}
                  className={`border-b border-white/30 py-3 font-normal ${i > 1 ? "text-right" : "text-left"}`}
                >
                  <Mono className="text-white/50">{h}</Mono>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items?.map((row, i) => (
              <tr key={`${row.item}-${i}`} className="border-b border-line transition-colors hover:bg-white/[0.02]">
                <td className="py-6 text-[30px] font-light">{row.item}</td>
                <td className="py-6 text-[21px] font-light text-white/55">{row.scope}</td>
                <td className="py-6 text-right font-mono text-[26px]">{fmt(row.amount)}</td>
                <td className="py-6 text-right font-mono text-[20px] text-white/50">
                  {total > 0 ? Math.round((row.amount / total) * 100) : 0}%
                </td>
              </tr>
            ))}
            <tr className="border-t border-accent">
              <td
                className="pt-8 font-mono text-[18px] uppercase tracking-[0.14em] text-accent"
                colSpan={2}
              >
                Total
              </td>
              <td className="pt-8 text-right font-mono text-[44px] text-accent">{fmt(total)}</td>
              <td className="pt-8 text-right font-mono text-[20px] text-white/50">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Bio({ data }: { data: BioSectionData }) {
  return (
    <div className="grid h-full grid-cols-12 px-[72px] py-[48px]">
      <div className="col-span-4 flex flex-col pr-10">
        <Tag>{data.bioTag}</Tag>
        <Media
          label="MEDIA SLOT 06 — PORTRAIT"
          spec="800 × 800 · 1:1"
          src={urlFor(data.portrait, 800)}
          className="mb-8 h-[260px] w-[260px]"
        />
        <div className="text-[44px] font-light leading-none tracking-[-0.02em]">
          {data.artistName}
        </div>
        <p className="mt-5 text-[22px] font-light leading-[1.5] text-white/70">{data.bioText}</p>
      </div>
      <div className="col-span-5 flex flex-col border-l border-line px-10">
        <Tag>{data.worksTag}</Tag>
        <div className="flex flex-1 flex-col gap-5">
          {data.pastWorks?.map((work, i) => (
            <div key={`${work.title}-${i}`} className="tactile flex flex-1 gap-6 border border-line p-4">
              <Media
                label={`SLOT 07.${i + 1}`}
                spec="640 × 400"
                src={urlFor(work.image, 800)}
                interactive={false}
                className="aspect-[8/5] h-full"
              />
              <div className="flex flex-col justify-center">
                <div className="text-[32px] font-light">{work.title}</div>
                <Mono className="mt-2 text-white/55">{work.venue}</Mono>
                <Mono className="mt-1 text-accent">{work.year}</Mono>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="col-span-3 flex flex-col border-l border-line pl-10">
        <Tag>{data.contactTag}</Tag>
        <div className="flex flex-col">
          {data.contacts?.map((c, i) => (
            <div key={`${c.label}-${i}`} className="tactile border-t border-line px-2 py-4">
              <Mono className="text-white/45">{c.label}</Mono>
              <div className="mt-1 text-[22px] font-light text-white/90">{c.value}</div>
            </div>
          ))}
        </div>
        <div className="mt-auto text-[52px] font-light leading-none tracking-[-0.03em] text-accent">
          {data.closingText}
        </div>
      </div>
    </div>
  );
}

/* ---------- section router & nav ---------- */

function renderSection(section: DeckSection) {
  switch (section._type) {
    case "coverSection":
      return <Cover data={section} />;
    case "summarySection":
      return <Summary data={section} />;
    case "conceptSection":
      return <Concept data={section} />;
    case "journeySection":
      return <Journey data={section} />;
    case "previsSection":
      return <Previs data={section} />;
    case "previsDetailSection":
      return <PrevisDetail data={section} />;
    case "spatialSection":
      return <Spatial data={section} />;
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

function Nav({ labels }: { labels: string[] }) {
  return (
    <nav className="no-print fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#0B0C0E]/80 px-2 py-2 backdrop-blur-md">
      <div className="flex items-center gap-0.5 px-1">
        {labels.map((s, i) => (
          <a
            key={`${s}-${i}`}
            href={`#${slideId(i + 1)}`}
            title={s}
            className="rounded-full px-2.5 py-1.5 font-mono text-[11px] tracking-widest text-white/50 transition hover:bg-white/10 hover:text-accent"
          >
            {pad(i + 1)}
          </a>
        ))}
      </div>
      <button
        onClick={() => window.print()}
        className="ml-1 cursor-pointer rounded-full bg-accent px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-[#0B0C0E] transition hover:brightness-110 active:scale-[0.98]"
      >
        Download / Print PDF
      </button>
    </nav>
  );
}

export default function App() {
  const deck = usePitchDeck();

  useEffect(() => {
    const fit = () =>
      document.documentElement.style.setProperty("--s", String(window.innerWidth / 1920));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (deck.title) {
      document.title = `${deck.title} — Installation Pitch Deck`;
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
      <AmbientNoiseGrid />
      <main className="relative z-10">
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
              {renderSection(section)}
            </Slide>
          );
        })}
        <Nav labels={labels} />
      </main>
    </>
  );
}
