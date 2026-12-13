import { useApp } from "../state";
import { RuleCard, StatusPill } from "../components/RuleCard";
import { IconArrow, IconExternal } from "../components/Icons";
import { LivePanel, StepsPanel } from "../components/Panels";
import type { Tab } from "../components/TabBar";
import { LoadState } from "./common";
import { gnot } from "../lib/format";
import { gnowebPath, HUB } from "../lib/net";

export default function Bounties({ onHunt, go }: { onHunt: (id: number) => void; go: (t: Tab) => void }) {
  const { bounties, net } = useApp();
  const open = (bounties ?? []).filter((b) => b.status !== "broken");
  const featured = [...open].sort((a, b) => a.id - b.id).find((b) => b.pot > 0) ?? open[0] ?? bounties?.[0];
  return (
    <>
      <LivePanel go={go} />
      <StepsPanel go={go} />
      <section className="dp list-panel" id="bounty-list">
        <div className="lhead"><h2>Open bounties</h2><p>Pick one, read its rule and hunt. Pots are in GNOT, read live from {net.chainId}.</p></div>
        {!bounties ? <LoadState /> : (
          <>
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
            <div className="list">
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
    </>
  );
}
