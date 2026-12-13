import { motion } from "motion/react";
import { useApp } from "../state";
import { RuleCard, StatusPill } from "../components/RuleCard";
import { IconArrow, IconExternal, IconShield } from "../components/Icons";
import { LoadState } from "./common";
import { gnot, num } from "../lib/format";
import { gnowebPath, HUB } from "../lib/net";

export default function Bounties({ onHunt }: { onHunt: (id: number) => void }) {
  const { bounties, stats, net } = useApp();
  const open = (bounties ?? []).filter((b) => b.status !== "broken");
  const featured = [...open].sort((a, b) => a.id - b.id).find((b) => b.pot > 0) ?? open[0] ?? bounties?.[0];
  const solvent = stats ? stats.realmBalance >= stats.totalHeld : true;
  return (
    <section className="stack">
      <div className="hero">
        <motion.p className="eyebrow" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.5 }}>Bug bounties on Gno.land</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 12, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.6, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}>Break the rule.<br />The chain pays you.</motion.h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>Authors lock GNOT behind a public rule. Find an input that breaks it and the chain checks your proof and pays you. No judge, no admin key.</motion.p>
      </div>

      {!bounties ? <LoadState /> : (
        <>
          <div className="stats">
            <div className="stat"><span className="eyebrow">Locked in bounties</span><strong className="num">{gnot(stats?.totalHeld ?? 0)} <small>GNOT</small></strong></div>
            <div className="stat"><span className="eyebrow">Paid to finders</span><strong className="num">{gnot(stats?.totalPaid ?? 0)} <small>GNOT</small></strong></div>
            <div className="stat"><span className="eyebrow">Rules broken</span><strong className="num">{num(stats?.broken ?? 0)}<small> / {num(stats?.bounties ?? 0)}</small></strong></div>
            <div className={"stat solvency " + (solvent ? "ok" : "short")}>
              <span className="eyebrow"><IconShield width={14} height={14} /> Solvency</span>
              <strong>{solvent ? "Fully backed" : "Short"}</strong>
              <small className="num">{gnot(stats?.realmBalance ?? 0)} held for {gnot(stats?.totalHeld ?? 0)} owed</small>
            </div>
          </div>

          {featured ? (
            <div className="featured">
              <RuleCard b={featured} big />
              <div className="featured-side">
                <p className="eyebrow">How to break it</p>
                <ol className="steps">
                  <li><b>Read the check.</b> The exact code the chain runs is public.</li>
                  <li><b>Seal your input.</b> It's hashed in your browser with a secret salt, so nobody can copy it.</li>
                  <li><b>Reveal next block.</b> The chain runs the check. If the rule broke, the earliest seal wins the pot.</li>
                </ol>
                {featured.status === "open" ? <button type="button" className="btn btn-lg btn-break" onClick={() => onHunt(featured.id)}>Hunt bounty #{featured.id}<IconArrow width={18} height={18} /></button> : null}
                <a className="link" href={gnowebPath(net, featured.registrar, "$source")} target="_blank" rel="noreferrer">Read the check <IconExternal width={14} height={14} /></a>
              </div>
            </div>
          ) : null}

          <div className="list surface">
            <div className="list-head"><p className="eyebrow">All bounties · live from {net.chainId}</p><a className="link" href={gnowebPath(net, HUB)} target="_blank" rel="noreferrer">gnoweb <IconExternal width={14} height={14} /></a></div>
            {bounties.length === 0 ? <p className="empty">No bounties yet. Post the first one from the Post tab.</p> : bounties.map((b) => (
              <button key={b.id} type="button" className="row" onClick={() => b.status === "open" ? onHunt(b.id) : window.open(gnowebPath(net, HUB, ":bounty/" + b.id), "_blank", "noopener")}>
                <span className="row-id num">#{b.id}</span>
                <span className="row-main"><span className="row-title">{b.title}</span><span className="row-sub">{b.rule}</span></span>
                <span className="row-right"><span className="num row-pot">{gnot(b.status === "broken" ? b.paid ?? 0 : b.pot)} GNOT</span><StatusPill status={b.status} /></span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
