import { useEffect, useState } from "react";
import { useApp } from "../state";
import { MorphButton, CopyBox, ErrorLine, type BtnState } from "../components/ui";
import { IconUpload } from "../components/Icons";
import { parseTicket, type Ticket } from "../lib/ticket";
import { qevalJSON } from "../lib/rpc";
import { call, gnokeyCmd } from "../lib/adena";
import type { SealStatus } from "../lib/types";
import { num } from "../lib/format";
import { RuleCard } from "../components/RuleCard";

export default function Reveal() {
  const { net, height, bounties, wallet, adena, refresh } = useApp();
  const [ticket, setTicket] = useState<Ticket>();
  const [paste, setPaste] = useState("");
  const [err, setErr] = useState<string>();
  const [seal, setSeal] = useState<SealStatus>();
  const [rState, setRState] = useState<BtnState>("idle");
  const [sState, setSState] = useState<BtnState>("idle");
  const b = bounties?.find((x) => x.id === ticket?.bountyId);

  const load = async (text: string) => {
    setErr(undefined);
    try {
      const t = await parseTicket(text);
      if (t.chainId !== net.chainId) throw new Error("This ticket is for " + t.chainId + ". Switch the network at the top to use it.");
      setTicket(t);
    } catch (e) { setTicket(undefined); setErr(e instanceof Error ? e.message : String(e)); }
  };
  useEffect(() => {
    if (!ticket) return;
    const ac = new AbortController();
    qevalJSON<SealStatus>(net, ticket.hub + ".SealStatus(" + ticket.bountyId + ", \"" + ticket.seal + "\")", ac.signal).then(setSeal).catch(() => {});
    return () => ac.abort();
  }, [ticket, height]);

  const ready = !!seal?.exists && (seal.height ?? 0) < height;
  const reveal = async () => {
    if (!ticket) return;
    setRState("loading"); setErr(undefined);
    try { await call(net, wallet ?? ticket.hunter, ticket.hub, "Reveal", [String(ticket.bountyId), ticket.input, ticket.salt]); setRState("done"); refresh(); }
    catch (e) { setRState("error"); setErr(e instanceof Error ? e.message : String(e)); }
  };
  const settle = async () => {
    if (!ticket || !wallet) return;
    setSState("loading");
    try { await call(net, wallet, ticket.hub, "Settle", [String(ticket.bountyId)]); setSState("done"); refresh(); }
    catch (e) { setSState("error"); setErr(e instanceof Error ? e.message : String(e)); }
  };
  const blocksLeft = b?.status === "settling" ? Math.max(0, b.settleAt - height) : 0;
  return (
    <section className="stack narrow">
      <header className="page-head"><p className="eyebrow">Step 2 of 2</p><h2>Reveal and settle</h2><p className="lead-sm">Load your ticket. Once your seal is in an earlier block, reveal it and the chain runs the check. If the rule broke, a 30-block window lets any earlier seal take priority, then anyone can settle.</p></header>
      <div className="surface panel stack-sm">
        <label className="drop">
          <IconUpload width={22} height={22} />
          <span>Choose your ticket file</span>
          <input type="file" accept="application/json,.json" onChange={async (e) => { const f = e.target.files?.[0]; if (f) load(await f.text()); }} />
        </label>
        <details className="paste"><summary>Or paste the ticket text</summary>
          <textarea className="input mono" rows={4} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder='{"v":1,...}' />
          <button type="button" className="btn btn-secondary" disabled={!paste} onClick={() => load(paste)}>Load ticket</button>
        </details>
        {err ? <ErrorLine>{err}</ErrorLine> : null}
      </div>
      {ticket ? (
        <div className="surface panel stack-sm reveal-in">
          <div className="kv"><span className="eyebrow">Bounty</span><span className="num">#{ticket.bountyId}</span></div>
          <div className="kv"><span className="eyebrow">Seal on chain</span><span className="num">{seal === undefined ? "Checking…" : seal.exists ? "Yes, block " + num(seal.height ?? 0) : "Not found"}</span></div>
          <div className="kv"><span className="eyebrow">Current block</span><span className="num">{num(height)}</span></div>
          <MorphButton state={rState} variant="break" full labels={{ idle: "Reveal with Adena", loading: "Waiting for Adena…", done: "Revealed", error: "Reveal failed, try again" }} onClick={reveal}
            disabled={!ready || !adena} reason={!seal?.exists ? "Your seal isn't on chain (yet). Send it from the Hunt tab." : !ready ? "Wait one block after your seal." : !adena ? "Adena is a desktop browser extension. Use the gnokey command below instead." : undefined} />
          <CopyBox label="Or reveal with gnokey" text={gnokeyCmd(net, ticket.hub, "Reveal", [String(ticket.bountyId), ticket.input, ticket.salt])} />
        </div>
      ) : null}
      {b && b.status !== "open" ? (
        <div className="stack-sm">
          <RuleCard b={b} />
          {b.status === "settling" ? (
            <div className="surface panel stack-sm">
              <p className="lead-sm num">{blocksLeft > 0 ? "Settle opens in " + num(blocksLeft) + " blocks (block " + num(b.settleAt) + ")." : "The window has ended. Anyone can settle now."}</p>
              <MorphButton state={sState} full labels={{ idle: "Settle with Adena", loading: "Waiting for Adena…", done: "Settled", error: "Settle failed, try again" }} onClick={settle} disabled={blocksLeft > 0 || !wallet} reason={blocksLeft > 0 ? "The settle window is still open." : !wallet ? "Connect Adena, or use gnokey below." : undefined} />
              <CopyBox label="Or settle with gnokey" text={gnokeyCmd(net, ticket!.hub, "Settle", [String(b.id)])} />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
