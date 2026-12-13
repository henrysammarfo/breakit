import { useApp } from "../state";
import { RuleCard } from "../components/RuleCard";
import { LoadState } from "./common";
import { gnot, num } from "../lib/format";
import { gnowebPath, HUB } from "../lib/net";
import { IconExternal } from "../components/Icons";

export default function Hall() {
  const { bounties, net } = useApp();
  if (!bounties) return <section className="dp pg"><LoadState /></section>;
  const broken = bounties.filter((b) => b.status === "broken");
  return (
    <section className="dp pg stack">
      <div className="page-intro"><p className="eyebrow">Hall of fame</p><p className="lead-sm">Every one of these is a public proof: the input, the finder and the block, kept on chain for good.</p></div>
      {broken.length === 0 ? <p className="empty surface panel">No rule has broken on {net.label} yet. Be the first.</p> : (
        <div className="hall-grid">
          {broken.map((b) => (
            <div key={b.id} className="stack-sm">
              <RuleCard b={b} />
              <div className="hall-meta">
                <span className="num">Paid {gnot(b.paid ?? 0)} GNOT at block {num(b.paidHeight ?? 0)}</span>
                <a className="link" href={gnowebPath(net, HUB, ":bounty/" + b.id)} target="_blank" rel="noreferrer">Proof <IconExternal width={14} height={14} /></a>
              </div>
              <p className="mono hex">Input bytes: {b.winner?.inputHex}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
