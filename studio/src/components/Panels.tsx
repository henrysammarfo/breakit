import { useEffect, useRef, type ReactNode } from "react";
import { useApp } from "../state";
import { ArrowGlyph } from "./Icons";
import { gnot, num } from "../lib/format";
import type { Bounty } from "../lib/types";
import { ICON_POSTER, ICON_VIDEO, IconGL, LoopPair, fadeIn, isSmall, makeVideo, onFrame, reducedMotion, riseIn, slideIn, unit } from "../lib/motion";
import type { Tab } from "./TabBar";

// ---- Entrance choreography (brief section 7): once per panel, never replays --
function usePanelEntrance(ref: React.RefObject<HTMLElement | null>, withCards: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) { el.querySelectorAll(".tblock,.svc").forEach((n) => n.classList.add("in")); return; }
    let ran = false;
    const run = () => {
      ran = true;
      const small = isSmall();
      const t0 = withCards && !small ? 270 : 0;
      const title = el.querySelector(".tblock"), para = el.querySelector(".ppara"), link = el.querySelector(".plink");
      if (title) slideIn(title, t0);
      if (para) fadeIn(para, t0 + 330);
      if (link) fadeIn(link, t0 + 330 + 120);
      if (withCards && !small) el.querySelectorAll(".svc").forEach((c, i) => riseIn(c, [0, 333, 667][i] ?? 667));
    };
    const off = onFrame(() => {
      const small = isSmall();
      if (!ran && el.getBoundingClientRect().top < innerHeight * (small ? 0.6 : 0.25)) run();
      if (withCards && small) {
        el.querySelectorAll<HTMLElement>(".svc:not(.in)").forEach((c) => { if (c.getBoundingClientRect().top < innerHeight * 0.92) riseIn(c, 0, 1.2); });
        if (ran && !el.querySelector(".svc:not(.in)")) off();
      } else if (ran) off();
    });
    return off;
  }, []);
}

function PanelHead({ title, para, link }: { title: string; para: string; link: { text: string; onClick: () => void } }) {
  return (
    <>
      <div className="tblock"><h2>{title}</h2></div>
      <hr className="hair" />
      <p className="ppara">{para}</p>
      <a className="plink" href="#" onClick={(e) => { e.preventDefault(); link.onClick(); }}><span className="ac"><ArrowGlyph /></span>{link.text}</a>
    </>
  );
}

// ---- Panel one: live numbers, scrolling past like the partners strip --------
type Mq = { k: string; label: string; value: string; unit?: string; sub?: string };
function liveCards(stats: ReturnType<typeof useApp>["stats"], bounties: Bounty[] | undefined): Mq[] {
  if (!stats) return [];
  const solvent = stats.realmBalance >= stats.totalHeld;
  const out: Mq[] = [
    { k: "held", label: "Locked in bounties", value: gnot(stats.totalHeld), unit: "GNOT" },
    { k: "paid", label: "Paid to finders", value: gnot(stats.totalPaid), unit: "GNOT" },
    { k: "broken", label: "Rules broken", value: num(stats.broken), unit: "of " + num(stats.bounties) },
    { k: "solv", label: "Solvency", value: solvent ? "Fully backed" : "Short", sub: gnot(stats.realmBalance) + " held, " + gnot(stats.totalHeld) + " owed" },
  ];
  for (const b of (bounties ?? []).slice(0, 8)) out.push({ k: "b" + b.id, label: "Bounty #" + b.id + " · " + (b.status === "open" ? "holding" : b.status === "settling" ? "settling" : "paid"), value: gnot(b.status === "broken" ? b.paid ?? 0 : b.pot), unit: "GNOT", sub: b.title });
  return out;
}

function Marquee({ items }: { items: Mq[] }) {
  const track = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = track.current, f = first.current;
    if (!t || !f || reducedMotion()) return;
    let x = 0;
    const off = onFrame((_n, dt) => {
      const set = f.offsetWidth + 23 * unit();
      if (!set) return;
      x += (90 * unit() * dt) / 1000;
      if (x >= set) x -= set;
      t.style.transform = "translate3d(" + -x + "px,0,0)";
    });
    return off;
  }, [items.length]);
  const set = (aria: boolean, ref?: React.Ref<HTMLDivElement>) => (
    <div className="mset" ref={ref} aria-hidden={aria || undefined}>
      {items.map((m) => (
        <div className="mcard" key={m.k}>
          <span className="mlabel">{m.label}</span>
          <strong className="mval num">{m.value}{m.unit ? <small>{m.unit}</small> : null}</strong>
          {m.sub ? <span className="msub">{m.sub}</span> : null}
        </div>
      ))}
    </div>
  );
  if (!items.length) return <div className="marquee"><div className="mtrack"><div className="mset">{[0, 1, 2, 3].map((i) => <div className="mcard skel" key={i} />)}</div></div></div>;
  return <div className="marquee" role="group" aria-label="Live numbers from the chain"><div className="mtrack" ref={track}>{set(false, first)}{set(true)}{set(true)}{set(true)}</div></div>;
}

export function LivePanel({ go }: { go: (t: Tab) => void }) {
  const { stats, bounties, net } = useApp();
  const ref = useRef<HTMLElement>(null);
  usePanelEntrance(ref, false);
  return (
    <section className="dp livep" id="partners" ref={ref}>
      <PanelHead title="Live on the chain" para={"Every number here is read straight from " + net.chainId + " and refreshed every ten seconds. Nothing is typed in by hand."} link={{ text: "Hunt a bounty", onClick: () => go("hunt") }} />
      <Marquee items={liveCards(stats, bounties)} />
    </section>
  );
}

// ---- Panel two: three steps, each with a live 3D icon ------------------------
const STEPS: { title: ReactNode; label: string; desc: string; x0: number; px: number; to: Tab }[] = [
  { title: "Read the public check", label: "Read the public check", desc: "Each bounty is a short, public check. You see exactly what counts.", x0: 109, px: 7.79, to: "bounties" },
  { title: <>Seal your<br />input</>, label: "Seal your input", desc: "Your input is hashed with a secret salt here, so nobody can copy it.", x0: 690, px: 49.29, to: "hunt" },
  { title: "Reveal and get paid", label: "Reveal and get paid", desc: "If the rule breaks, the chain pays the earliest proven finder.", x0: 1280, px: 91.43, to: "reveal" },
];

function useIconLoops(host: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const canvases = [...el.querySelectorAll<HTMLCanvasElement>("canvas.icon")];
    const va = makeVideo(ICON_VIDEO, true), vb = makeVideo(ICON_VIDEO, true);
    document.body.append(va, vb);
    const pair = new LoopPair(va, vb);
    const gls: IconGL[] = [];
    try { canvases.forEach((c, i) => gls.push(new IconGL(c, STEPS[i].x0))); } catch { return () => { va.remove(); vb.remove(); }; }
    const w = window as unknown as { __loops?: Record<string, unknown>; __REC?: boolean };
    const draw = () => {
      pair.step();
      gls.forEach((g, i) => {
        const r = canvases[i].getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50) return;
        if (g.draw(pair.active, pair.idle, pair.w)) canvases[i].classList.add("live");
      });
    };
    w.__loops = { ...(w.__loops ?? {}), icons: pair, draw };
    let off = () => {};
    if (reducedMotion()) {
      va.addEventListener("loadeddata", () => { va.currentTime = 0; setTimeout(draw, 200); }, { once: true });
      addEventListener("scroll", draw, { passive: true });
      off = () => removeEventListener("scroll", draw);
    } else {
      pair.start();
      off = onFrame(() => { if (!w.__REC) draw(); });
    }
    return () => { off(); va.remove(); vb.remove(); };
  }, []);
}

export function StepsPanel({ go }: { go: (t: Tab) => void }) {
  const ref = useRef<HTMLElement>(null);
  usePanelEntrance(ref, true);
  useIconLoops(ref);
  const toggle = (e: React.MouseEvent<HTMLElement>) => {
    if (!matchMedia("(hover: none)").matches) return;
    const card = e.currentTarget;
    const link = (e.target as HTMLElement).closest("a");
    if (card.classList.contains("on") && link) return;
    e.preventDefault();
    ref.current?.querySelectorAll(".svc").forEach((c) => { if (c !== card) c.classList.remove("on"); });
    card.classList.toggle("on");
  };
  return (
    <section className="dp stepsp" id="services" ref={ref}>
      <PanelHead title="How does BreakIt work?" para="Three steps, no middleman. The check is public code, your input stays secret until you reveal it, and the chain pays the earliest proven break." link={{ text: "Start hunting", onClick: () => go("hunt") }} />
      <div className="cards">
        {STEPS.map((s, i) => (
          <article key={i} className={"svc" + (i === 1 ? " two" : "")} tabIndex={0} aria-label={s.label}
            onClick={toggle} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { if ((e.target as HTMLElement).closest("a")) return; e.preventDefault(); (e.currentTarget as HTMLElement).classList.toggle("on"); } }}>
            <div className="face base">
              <span className="numtab">/0{i + 1}</span>
              <h3>{s.title}</h3>
              <a className="learn" href={"#" + s.to} onClick={(e) => { if (matchMedia("(hover: none)").matches && !(e.currentTarget.closest(".svc") as HTMLElement).classList.contains("on")) return; e.preventDefault(); go(s.to); }}><span className="lc"><ArrowGlyph /></span>Learn more</a>
            </div>
            <div className="face fill" aria-hidden="true">
              <span className="numtab">/0{i + 1}</span>
              <h3>{s.title}</h3>
              <p className="desc">{s.desc}</p>
              <a className="learn" href={"#" + s.to} tabIndex={-1} onClick={(e) => { e.preventDefault(); go(s.to); }}><span className="lc"><ArrowGlyph /></span>Learn more</a>
            </div>
            <canvas className="icon" aria-hidden="true" style={{ backgroundImage: "url(" + ICON_POSTER + ")", backgroundPosition: s.px + "% 49.85%" }} />
          </article>
        ))}
      </div>
    </section>
  );
}

