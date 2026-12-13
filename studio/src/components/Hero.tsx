import { useEffect, useRef } from "react";
import { useApp } from "../state";
import { ArrowGlyph, Chevron, Layers, Mark, IconWallet } from "./Icons";
import { TABS, type Tab } from "./TabBar";
import { HERO_POSTER, HERO_VIDEO, LoopPair, onFrame, paintHero, reducedMotion } from "../lib/motion";
import { num, short } from "../lib/format";

export interface HeroMeta { l1: string; l2: string; p: string; cta?: { text: string; to: Tab } }

// The Nightward hero: a dark frame, a pale stage with the looping velvet-and-shield video,
// notched tabs with concave fillets, a nav pill and the headline block.
export default function Hero({ tab, setTab, meta }: { tab: Tab; setTab: (t: Tab) => void; meta: HeroMeta }) {
  const { net, setNet, nets, height, wallet, connectWallet, adena } = useApp();
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const compact = tab !== "bounties";

  useEffect(() => {
    const va = a.current, vb = b.current;
    if (!va || !vb) return;
    const pair = new LoopPair(va, vb);
    const w = window as unknown as { __loops?: Record<string, unknown>; __REC?: boolean };
    w.__loops = { ...(w.__loops ?? {}), hero: pair };
    paintHero(pair);
    if (reducedMotion()) { va.addEventListener("loadeddata", () => { va.currentTime = 0; }, { once: true }); return; }
    pair.start();
    const off = onFrame(() => { if (w.__REC) return; pair.step(); paintHero(pair); });
    return () => { off(); va.pause(); vb.pause(); };
  }, []);

  const go = (t: Tab) => (e: React.MouseEvent) => { e.preventDefault(); setTab(t); };
  return (
    <header className={"hero" + (compact ? " compact" : "")} id="top">
      <div className="stage">
        <div className="hv" aria-hidden="true">
          <video ref={a} muted playsInline preload="auto" crossOrigin="anonymous" src={HERO_VIDEO} poster={HERO_POSTER} />
          <video ref={b} muted playsInline preload="auto" crossOrigin="anonymous" src={HERO_VIDEO} style={{ opacity: 0 }} />
        </div>
        <div className="hcopy">
          <h1 aria-label={meta.l1 + " " + meta.l2}>
            <span className="l1">{meta.l1}</span>
            <span className="l2"><Layers className="lay" />{meta.l2}</span>
          </h1>
          {meta.cta ? (
            <a className="crow" href={"#" + meta.cta.to} onClick={go(meta.cta.to)}><span className="ac"><ArrowGlyph /></span><span>{meta.cta.text}</span><i /></a>
          ) : null}
          <hr className="hrule" />
          <p>{meta.p}</p>
        </div>
      </div>
      <i className="t t-logo" /><i className="t t-right" /><i className="t t-bl" />
      <i className="f f1" /><i className="f f2" /><i className="f f3" /><i className="f f4" /><i className="f f5" /><i className="f f6" />

      <a className="logo" href="#bounties" onClick={go("bounties")} aria-label="BreakIt home"><span className="lmark"><Mark /></span><span>BREAKIT</span></a>

      <nav className="navpill" aria-label="Main">
        {TABS.map((t) => <a key={t.id} href={"#" + t.id} aria-current={tab === t.id ? "page" : undefined} onClick={go(t.id)}>{t.label}</a>)}
      </nav>

      <div className="rtab">
        <span className="pill pill-block" aria-live="polite"><i className="ldot" aria-hidden="true" />Block {height ? "#" + num(height) : "…"}<Chevron className="chev" /></span>
        {adena ? (
          <button type="button" className="pill pill-cta" onClick={() => connectWallet().catch(() => {})}><span className="ac"><IconWallet /></span>{wallet ? short(wallet, 5) : "Connect Adena"}</button>
        ) : (
          <a className="pill pill-cta" href="#post" onClick={go("post")}><span className="ac"><ArrowGlyph /></span>Post a bounty</a>
        )}
      </div>

      <div className="netmode" role="group" aria-label="Network">
        <span className="nlabel">Chain</span>
        {nets.map((n) => (
          <button key={n.id} type="button" aria-pressed={net.id === n.id} title={n.label + " · " + n.chainId} onClick={() => setNet(n.id)}>{n.id === "mainnet" ? "Main" : n.id === "testnet" ? "Test" : "Local"}</button>
        ))}
      </div>
    </header>
  );
}
