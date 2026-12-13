import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type ThumbVariant =
  | "norr"
  | "aurel"
  | "forma"
  | "kinfolk"
  | "halo"
  | "atlas"
  | "solstice"
  | "monolith";

interface Palette {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  soft: string;
  brand: string;
  headline: [string, string];
  sub: string;
  layout: "editorial" | "split" | "dashboard";
  art: "arch" | "bottle" | "bento" | "door" | "orb" | "chart" | "sun" | "type";
  serif: boolean;
}

const PALETTES: Record<ThumbVariant, Palette> = {
  norr: {
    bg: "#f1ece2",
    ink: "#191812",
    muted: "#7a7364",
    accent: "#a94e2b",
    soft: "#d9cfbc",
    brand: "NORR",
    headline: ["Spaces that", "breathe."],
    sub: "Architecture for quieter living, made in Oslo.",
    layout: "editorial",
    art: "arch",
    serif: true,
  },
  aurel: {
    bg: "#f6ebe5",
    ink: "#33231f",
    muted: "#8c7169",
    accent: "#b56a5d",
    soft: "#e8d3ca",
    brand: "AUREL",
    headline: ["Skin,", "softly."],
    sub: "Barrier-first formulas, made in small batches.",
    layout: "split",
    art: "bottle",
    serif: true,
  },
  forma: {
    bg: "#09090f",
    ink: "#f3f2fa",
    muted: "#8f8da6",
    accent: "#8b8cf9",
    soft: "#17172a",
    brand: "forma",
    headline: ["Design ops,", "in flow."],
    sub: "One calm surface for every design decision.",
    layout: "dashboard",
    art: "bento",
    serif: false,
  },
  kinfolk: {
    bg: "#eae5d6",
    ink: "#2d3024",
    muted: "#777a64",
    accent: "#69724a",
    soft: "#d6d3c1",
    brand: "KINFOLK",
    headline: ["A slower", "kind of stay."],
    sub: "Six rooms in a quiet corner of Copenhagen.",
    layout: "split",
    art: "door",
    serif: true,
  },
  halo: {
    bg: "#07070c",
    ink: "#f5f2ff",
    muted: "#918ca8",
    accent: "#a78bfa",
    soft: "#15111f",
    brand: "HALO",
    headline: ["Intelligence,", "illuminated."],
    sub: "Independent research on machine reasoning.",
    layout: "dashboard",
    art: "orb",
    serif: false,
  },
  atlas: {
    bg: "#f3f5fa",
    ink: "#0e1729",
    muted: "#66748c",
    accent: "#2f6fed",
    soft: "#dde5f3",
    brand: "ATLAS",
    headline: ["Finance,", "considered."],
    sub: "Accounts, cards and clarity for growing teams.",
    layout: "dashboard",
    art: "chart",
    serif: false,
  },
  solstice: {
    bg: "#ead9c2",
    ink: "#3a2c1d",
    muted: "#8b765a",
    accent: "#bd7a36",
    soft: "#dcc5a4",
    brand: "SOLSTICE",
    headline: ["Chase the", "long light."],
    sub: "A travel journal from the edge of the map.",
    layout: "editorial",
    art: "sun",
    serif: true,
  },
  monolith: {
    bg: "#eceae5",
    ink: "#121211",
    muted: "#77756f",
    accent: "#121211",
    soft: "#d8d6cf",
    brand: "MONOLITH",
    headline: ["Work,", "without noise."],
    sub: "Independent designer. Selected projects, 2020—26.",
    layout: "editorial",
    art: "type",
    serif: false,
  },
};

const serifStack = "var(--font-serif), Georgia, serif";
const sansStack = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif";

export function SiteThumb({
  variant = "norr",
  className,
}: {
  variant?: string;
  className?: string;
}) {
  const p = PALETTES[(variant as ThumbVariant) in PALETTES ? (variant as ThumbVariant) : "norr"];
  const headingStyle: CSSProperties = {
    fontFamily: p.serif ? serifStack : sansStack,
    color: p.ink,
    fontSize: p.serif ? "10.5cqw" : "8.8cqw",
    lineHeight: p.serif ? 0.88 : 1,
    letterSpacing: p.serif ? "-0.025em" : "-0.045em",
    fontWeight: p.serif ? 400 : 600,
  };

  return (
    <div
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
      style={
        {
          background: p.bg,
          color: p.ink,
          containerType: "inline-size",
          fontFamily: sansStack,
        } as CSSProperties
      }
    >
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {p.layout === "editorial" && (
        <div className="flex h-full flex-col px-[5cqw] pb-[4cqw] pt-[4cqw]">
          <ThumbNav p={p} />
          <div className="mt-[4.5cqw] flex items-end justify-between gap-[4cqw]">
            <div>
              <p
                className="mb-[2.2cqw] uppercase"
                style={{
                  fontFamily: sansStack,
                  fontSize: "1.7cqw",
                  letterSpacing: "0.16em",
                  color: p.muted,
                }}
              >
                {p.brand === "MONOLITH" ? "Selected work — 2020 / 26" : "Architecture · Interiors"}
              </p>
              <h4 style={headingStyle}>
                {p.headline[0]}
                <br />
                <em style={{ color: p.accent }}>{p.headline[1]}</em>
              </h4>
            </div>
            <p
              className="max-w-[21cqw] pb-[0.5cqw] leading-[1.6]"
              style={{ fontSize: "1.95cqw", color: p.muted }}
            >
              {p.sub}
            </p>
          </div>
          <div className="relative mt-auto overflow-hidden" style={{ height: "29cqw" }}>
            <ThumbArt art={p.art} p={p} />
            <div
              className="absolute inset-x-0 bottom-0 flex items-end justify-between px-[1.6cqw] pb-[1.2cqw] uppercase"
              style={{ fontSize: "1.35cqw", letterSpacing: "0.12em", color: "#f6eddd" }}
            >
              <span>Villa Sæter — 2025</span>
              <span className="opacity-70">Morning light</span>
            </div>
          </div>
        </div>
      )}

      {p.layout === "split" && (
        <div className="flex h-full flex-col px-[5cqw] pb-[4.5cqw] pt-[4cqw]">
          <ThumbNav p={p} />
          <div className="mt-[4cqw] grid flex-1 grid-cols-[1.08fr_0.92fr] items-center gap-[3.5cqw]">
            <div>
              <p
                className="mb-[2.2cqw] uppercase"
                style={{
                  fontSize: "1.65cqw",
                  letterSpacing: "0.17em",
                  color: p.muted,
                }}
              >
                Since 2019 — Copenhagen
              </p>
              <h4 style={headingStyle}>
                {p.headline[0]}
                <br />
                <em style={{ color: p.accent }}>{p.headline[1]}</em>
              </h4>
              <p
                className="mt-[2.4cqw] max-w-[22cqw] leading-[1.6]"
                style={{ fontSize: "1.95cqw", color: p.muted }}
              >
                {p.sub}
              </p>
              <span
                className="mt-[3cqw] inline-flex items-center gap-[0.8cqw] rounded-full px-[2.2cqw] py-[1.1cqw]"
                style={{
                  background: p.ink,
                  color: p.bg,
                  fontSize: "1.65cqw",
                  letterSpacing: "0.03em",
                }}
              >
                Discover more <span style={{ color: p.accent }}>↗</span>
              </span>
            </div>
            <div className="relative h-[44cqw] overflow-hidden" style={{ background: p.soft }}>
              <ThumbArt art={p.art} p={p} />
            </div>
          </div>
        </div>
      )}

      {p.layout === "dashboard" && (
        <div className="relative flex h-full flex-col px-[5cqw] pb-[4cqw] pt-[4cqw]">
          <ThumbNav p={p} />
          <div className="mt-[3.5cqw] grid flex-1 grid-cols-[1fr_1.05fr] items-center gap-[3cqw]">
            <div>
              <div
                className="mb-[2.4cqw] inline-flex items-center gap-[1cqw] rounded-full px-[1.8cqw] py-[0.8cqw]"
                style={{
                  border: `1px solid ${p.ink}1f`,
                  fontSize: "1.5cqw",
                  color: p.muted,
                  letterSpacing: "0.06em",
                }}
              >
                <span
                  className="inline-block rounded-full"
                  style={{ width: "1.2cqw", height: "1.2cqw", background: p.accent }}
                />
                New — 2026 release
              </div>
              <h4 style={headingStyle}>
                {p.headline[0]}
                <br />
                <span style={{ color: p.accent }}>{p.headline[1]}</span>
              </h4>
              <p
                className="mt-[2.4cqw] max-w-[23cqw] leading-[1.6]"
                style={{ fontSize: "1.95cqw", color: p.muted }}
              >
                {p.sub}
              </p>
              <div className="mt-[3.2cqw] flex items-center gap-[2.2cqw]">
                <span
                  className="rounded-full px-[2.2cqw] py-[1.1cqw]"
                  style={{ background: p.accent, color: p.art === "chart" ? "#fff" : "#0b0b12", fontSize: "1.6cqw", fontWeight: 600 }}
                >
                  Start free
                </span>
                <span style={{ fontSize: "1.6cqw", color: p.muted }}>
                  Book a demo <span style={{ color: p.accent }}>→</span>
                </span>
              </div>
            </div>
            <div
              className="relative overflow-hidden rounded-[1.2cqw] border p-[2cqw]"
              style={{
                height: "43cqw",
                borderColor: `${p.ink}16`,
                background: p.art === "chart" ? "#ffffff" : `${p.ink}0d`,
                boxShadow: p.art === "chart" ? "0 2cqw 5cqw -2cqw rgba(14,23,41,0.18)" : "none",
              }}
            >
              <ThumbArt art={p.art} p={p} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ThumbNav({ p }: { p: Palette }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-[1.6cqw]">
        <span
          style={{
            fontFamily: p.serif ? serifStack : sansStack,
            fontSize: "3.1cqw",
            letterSpacing: p.serif ? "-0.01em" : "0.12em",
            fontWeight: p.serif ? 400 : 600,
          }}
        >
          {p.brand}
          <sup style={{ fontSize: "1.4cqw", opacity: 0.55, marginLeft: "0.3cqw" }}>®</sup>
        </span>
      </div>
      <div className="flex items-center gap-[2.4cqw]" style={{ color: p.muted }}>
        {["Work", "Studio", "Journal"].map((link) => (
          <span key={link} style={{ fontSize: "1.7cqw", letterSpacing: "0.02em" }}>
            {link}
          </span>
        ))}
        <span
          className="rounded-full px-[1.9cqw] py-[0.8cqw]"
          style={{
            border: `1px solid ${p.ink}30`,
            color: p.ink,
            fontSize: "1.55cqw",
            letterSpacing: "0.04em",
          }}
        >
          Enquire ↗
        </span>
      </div>
    </div>
  );
}

function ThumbArt({ art, p }: { art: Palette["art"]; p: Palette }) {
  if (art === "arch") {
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse at 74% 18%, #f8edd6 0%, transparent 54%), linear-gradient(165deg,#c9b79f,#b29d83 48%,#8c7762)",
        }}
      >
        <div
          className="absolute bottom-0 left-[8%] h-[92%] w-[48%]"
          style={{ background: "linear-gradient(100deg,#e8d9c1,#d6c3a6 70%,#c3ad8d)" }}
        />
        <div
          className="absolute bottom-0 left-[20%] h-[74%] w-[25%] rounded-t-full"
          style={{ background: "linear-gradient(180deg,#54493c,#2b2620 55%,#1b1814)" }}
        />
        <div
          className="absolute bottom-0 right-[24%] h-[84%] w-[5%]"
          style={{ background: "linear-gradient(90deg,#b5a086,#d7c7ae 40%,#9d8870)" }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[14%]"
          style={{ background: "linear-gradient(180deg,#a28b70,#73604b)" }}
        />
        <div
          className="absolute -top-[10%] left-[53%] h-[130%] w-[22%] blur-[2px]"
          style={{
            background: "linear-gradient(180deg,rgba(255,247,225,.7),rgba(255,247,225,0) 72%)",
            transform: "skewX(-14deg)",
          }}
        />
      </div>
    );
  }

  if (art === "bottle") {
    return (
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 22%, #fbf2ed 0%, transparent 58%), linear-gradient(180deg,#f0ddd4,#e2c9be)",
        }}
      >
        <div
          className="absolute left-1/2 top-[48%] h-[44%] w-[26%] -translate-x-1/2 rounded-b-[3cqw] rounded-t-[1.4cqw]"
          style={{
            background: "linear-gradient(100deg,#fdf7f2 0%,#f3e1d8 46%,#d9b3a5 100%)",
            boxShadow: "inset -1cqw 0 2cqw rgba(181,106,93,.18), 0 2cqw 4cqw -1cqw rgba(120,70,58,.34)",
          }}
        >
          <div className="absolute inset-x-[20%] top-[32%] text-center">
            <div style={{ fontSize: "1.5cqw", letterSpacing: "0.2em", color: "#8b5f53" }}>AUREL</div>
            <div
              className="mx-auto mt-[0.8cqw] h-px w-[46%]"
              style={{ background: "rgba(139,95,83,.35)" }}
            />
            <div
              className="mt-[0.8cqw]"
              style={{ fontFamily: serifStack, fontSize: "2.4cqw", color: "#6c4a40" }}
            >
              Nr. 02
            </div>
          </div>
        </div>
        <div
          className="absolute left-1/2 top-[40%] h-[8%] w-[9%] -translate-x-1/2 rounded-t-[0.6cqw]"
          style={{ background: "linear-gradient(90deg,#c7a596,#eed3c7)" }}
        />
        <div
          className="absolute bottom-[8%] left-1/2 h-[2cqw] w-[38%] -translate-x-1/2 rounded-full blur-[1.2cqw]"
          style={{ background: "rgba(120,70,58,.22)" }}
        />
        <div
          className="absolute bottom-[6%] right-[8%] select-none"
          style={{ fontFamily: serifStack, fontSize: "2cqw", color: "rgba(139,95,83,.65)" }}
        >
          Barrier care
        </div>
      </div>
    );
  }

  if (art === "door") {
    return (
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 70% 20%, #e9e4cf 0%, transparent 55%), linear-gradient(180deg,#cfc9ae,#a8a287)",
        }}
      >
        <div
          className="absolute bottom-0 left-[16%] h-[86%] w-[56%] rounded-t-full"
          style={{ background: "linear-gradient(100deg,#e5dfc9,#cbc5ab)" }}
        />
        <div
          className="absolute bottom-0 left-[28%] h-[68%] w-[32%] rounded-t-full"
          style={{ background: "linear-gradient(180deg,#3b3d2e,#25271d 60%,#1b1c15)" }}
        />
        <div
          className="absolute bottom-0 right-0 h-[36%] w-[34%]"
          style={{ background: "linear-gradient(180deg,#8e8a6f,#6c6953)" }}
        />
        <div
          className="absolute right-[9%] top-[13%] h-[26%] w-[18%] rounded-t-full"
          style={{ border: "1px solid rgba(58,60,44,.35)" }}
        />
      </div>
    );
  }

  if (art === "bento") {
    return (
      <div className="absolute inset-0">
        <div className="grid h-full grid-cols-2 grid-rows-3 gap-[1.2cqw]">
          <div
            className="col-span-2 row-span-2 rounded-[0.9cqw] border p-[1.6cqw]"
            style={{
              borderColor: "rgba(255,255,255,.1)",
              background: "linear-gradient(140deg,rgba(124,92,246,.24),rgba(255,255,255,.02))",
            }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontSize: "1.4cqw", color: "#b9b6d0", letterSpacing: "0.08em" }}>
                WEEKLY SHIP RATE
              </span>
              <span style={{ fontSize: "1.4cqw", color: "#9f8bfa" }}>+24%</span>
            </div>
            <div style={{ fontFamily: sansStack, fontSize: "5.4cqw", fontWeight: 600, letterSpacing: "-.04em", lineHeight: 1.1 }}>
              128
            </div>
            <div className="mt-[1.2cqw] flex h-[6cqw] items-end gap-[0.6cqw]">
              {[35, 52, 44, 68, 58, 82, 74, 96, 88, 100].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t-[0.2cqw]"
                  style={{
                    height: `${h}%`,
                    background:
                      i > 6
                        ? "linear-gradient(180deg,#a78bfa,#6366f1)"
                        : "rgba(167,139,250,.22)",
                  }}
                />
              ))}
            </div>
          </div>
          <div
            className="rounded-[0.9cqw] border p-[1.3cqw]"
            style={{ borderColor: "rgba(255,255,255,.1)", background: "rgba(255,255,255,.04)" }}
          >
            <div style={{ fontSize: "1.4cqw", color: "#b9b6d0" }}>In review</div>
            <div style={{ fontSize: "3.4cqw", fontWeight: 600 }}>12</div>
          </div>
          <div
            className="rounded-[0.9cqw] border p-[1.3cqw]"
            style={{
              borderColor: "rgba(167,139,250,.28)",
              background: "linear-gradient(150deg,rgba(167,139,250,.26),rgba(99,102,241,.1))",
            }}
          >
            <div style={{ fontSize: "1.4cqw", color: "#d7d1f6" }}>Cycle time</div>
            <div style={{ fontSize: "3.4cqw", fontWeight: 600 }}>2.4d</div>
          </div>
        </div>
      </div>
    );
  }

  if (art === "orb") {
    return (
      <div className="absolute inset-0">
        <div
          className="absolute left-1/2 top-1/2 h-[30cqw] w-[30cqw] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 36% 30%, #e9dcff 0%, #a78bfa 34%, #6d4bd8 62%, #1b1133 100%)",
            boxShadow: "0 0 8cqw 1cqw rgba(139,92,246,.4), inset -2cqw -3cqw 6cqw rgba(0,0,0,.5)",
          }}
        />
        {[1.5, 1.9, 2.4].map((scale, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: `${30 * scale}cqw`,
              height: `${9 * scale}cqw`,
              border: "1px solid rgba(167,139,250,.22)",
              transform: `translate(-50%,-50%) rotate(${-18 + i * 16}deg)`,
            }}
          />
        ))}
        <div className="absolute bottom-[2cqw] left-0 right-0 flex justify-between" style={{ fontSize: "1.3cqw", color: "#8f88a8" }}>
          <span>arxiv:2603.11842</span>
          <span>Reasoning · Agents</span>
        </div>
      </div>
    );
  }

  if (art === "chart") {
    return (
      <div className="absolute inset-0 flex flex-col">
        <div className="flex items-center justify-between">
          <div>
            <div style={{ fontSize: "1.35cqw", color: "#7a869c", letterSpacing: "0.08em" }}>TOTAL BALANCE</div>
            <div style={{ fontSize: "4.2cqw", fontWeight: 600, letterSpacing: "-.03em" }}>$248,920</div>
          </div>
          <div
            className="rounded-[0.6cqw] px-[1.2cqw] py-[0.6cqw]"
            style={{ background: "#e8f7ef", color: "#1d8a56", fontSize: "1.3cqw" }}
          >
            +12.4%
          </div>
        </div>
        <div className="mt-[2cqw] flex flex-1 items-end gap-[0.9cqw]">
          {[38, 52, 44, 66, 58, 78, 70, 92, 84, 100, 94, 112].map((h, i) => (
            <div key={i} className="flex-1" style={{ height: `${(h / 112) * 100}%`, background: i > 8 ? "#2f6fed" : "#dbe4f2", borderRadius: "0.4cqw 0.4cqw 0 0" }} />
          ))}
        </div>
        <div className="mt-[1.4cqw] flex items-center justify-between border-t pt-[1.2cqw]" style={{ borderColor: "#e7ebf3", fontSize: "1.25cqw", color: "#8a96aa" }}>
          <span>Checking</span><span>Savings</span><span>Treasury</span>
        </div>
        <div
          className="absolute right-0 top-[42%] w-[46%] rounded-[0.8cqw] p-[1.3cqw] text-white"
          style={{ background: "linear-gradient(140deg,#2f6fed,#173f96)", boxShadow: "0 1.4cqw 3cqw -1cqw rgba(47,111,237,.5)" }}
        >
          <div style={{ fontSize: "1.25cqw", opacity: 0.7, letterSpacing: "0.1em" }}>ATLAS CARD</div>
          <div className="mt-[1.4cqw]" style={{ fontSize: "1.7cqw", letterSpacing: "0.14em" }}>•••• 4821</div>
        </div>
      </div>
    );
  }

  if (art === "sun") {
    return (
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: "linear-gradient(180deg,#e9cda4 0%,#d8ae7c 52%,#a97b4a 100%)" }}
      >
        <div
          className="absolute left-[58%] top-[16%] h-[24cqw] w-[24cqw] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(circle at 40% 36%,#fff2d4,#f0c486 56%,#d99a57)", filter: "blur(0.3cqw)" }}
        />
        <div
          className="absolute -left-[10%] bottom-0 h-[54%] w-[80%] rounded-t-[50%]"
          style={{ background: "linear-gradient(170deg,#9a7149,#6f4f31)" }}
        />
        <div
          className="absolute -right-[14%] bottom-0 h-[42%] w-[74%] rounded-t-[50%]"
          style={{ background: "linear-gradient(170deg,#825f3f,#553b26)" }}
        />
        <div
          className="absolute bottom-[24%] left-[8%] select-none uppercase"
          style={{ fontFamily: serifStack, fontStyle: "italic", fontSize: "2.4cqw", color: "#f8ead2", letterSpacing: "0.04em" }}
        >
          Lofoten, 68°N
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "linear-gradient(120deg,#e3e1db 0%,#d4d2cb 60%,#c4c2bb 100%)" }}
    >
      <div
        className="absolute -right-[4%] top-[8%] select-none"
        style={{ fontFamily: sansStack, fontSize: "4cqw", letterSpacing: "-.02em", color: "#121211" }}
      >
        PORTFOLIO — 24
      </div>
      <div
        className="absolute -bottom-[4%] left-[8%] select-none uppercase"
        style={{ fontFamily: sansStack, fontSize: "28cqw", fontWeight: 700, letterSpacing: "-.06em", color: "#121211", opacity: 0.92, lineHeight: 0.8 }}
      >
        MO
      </div>
      <div className="absolute bottom-[12%] right-[8%] h-[1px] w-[24%]" style={{ background: "#121211", opacity: 0.4 }} />
      <div className="absolute bottom-[6%] right-[8%]" style={{ fontSize: "1.4cqw", color: p.muted, letterSpacing: "0.12em" }}>
        GRID / TYPE / FORM
      </div>
    </div>
  );
}
