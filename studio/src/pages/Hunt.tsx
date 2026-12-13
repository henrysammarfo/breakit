import { useEffect, useMemo, useState } from "react";
import { useApp } from "../state";
import { MorphButton, CopyBox, Field, ErrorLine, type BtnState } from "../components/ui";
import { IconDownload, IconSeal, IconWallet } from "../components/Icons";
import { HUB } from "../lib/net";
import { isAddress, newSalt, sealHash } from "../lib/seal";
import { downloadTicket, makeTicket, type Ticket } from "../lib/ticket";
import { call, gnokeyCmd } from "../lib/adena";
import { gnot } from "../lib/format";
import { LoadState } from "./common";

export default function Hunt({ initialId, onDone }: { initialId?: number; onDone: () => void }) {
  const { bounties, net, wallet, adena, connectWallet } = useApp();
  const open = (bounties ?? []).filter((b) => b.status === "open");
  const [id, setId] = useState<number | undefined>(initialId);
  const [input, setInput] = useState("");
  const [hunter, setHunter] = useState("");
  const [ticket, setTicket] = useState<Ticket>();
  const [saved, setSaved] = useState(false);
  const [sealState, setSealState] = useState<BtnState>("idle");
  const [commitState, setCommitState] = useState<BtnState>("idle");
  const [err, setErr] = useState<string>();
  useEffect(() => { if (wallet && !hunter) setHunter(wallet); }, [wallet]);
  useEffect(() => { if (id === undefined && open[0]) setId(open[0].id); }, [open.length]);
  const b = open.find((x) => x.id === id);
  const bytes = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const inputErr = b && bytes > b.maxInput ? "This bounty takes at most " + b.maxInput + " bytes." : undefined;
  const addrErr = hunter && !isAddress(hunter) ? "That isn't a g1 address." : undefined;
  useEffect(() => { setTicket(undefined); setSaved(false); setSealState("idle"); setCommitState("idle"); }, [id, input, hunter, net.id]);

  if (!bounties) return <section className="dp pg"><LoadState /></section>;
  const makeSeal = async () => {
    if (!b) return;
    setSealState("loading"); setErr(undefined);
    const salt = newSalt();
    const seal = await sealHash(net.chainId, HUB, b.id, hunter, input, salt);
    setTicket(makeTicket({ chainId: net.chainId, hub: HUB, bountyId: b.id, hunter, input, salt, seal }));
    setSealState("done");
  };
  const commit = async () => {
    if (!ticket) return;
    setCommitState("loading"); setErr(undefined);
    try { await call(net, hunter, HUB, "Commit", [String(ticket.bountyId), ticket.seal]); setCommitState("done"); }
    catch (e) { setCommitState("error"); setErr(e instanceof Error ? e.message : String(e)); }
  };
  return (
    <section className="dp pg stack narrow">
      <div className="page-intro"><p className="eyebrow">Step 1 of 2</p><p className="lead-sm">Your input and salt are hashed here in your browser. Nothing leaves this page until you send the seal. Keep the ticket file: it's the only copy of your secret.</p></div>
      {open.length === 0 ? <p className="empty surface panel">No open bounties on {net.label} right now.</p> : (
        <div className="surface panel stack-sm">
          <Field id="bounty" label="Bounty">
            <div className="chips" role="radiogroup" aria-label="Bounty">
              {open.map((x) => <button type="button" role="radio" aria-checked={x.id === id} key={x.id} className={"chip" + (x.id === id ? " on" : "")} onClick={() => setId(x.id)}><span className="num">#{x.id}</span> {x.title}<span className="num chip-pot">{gnot(x.pot)}</span></button>)}
            </div>
          </Field>
          {b ? <blockquote className="rule-quote">{b.rule}</blockquote> : null}
          <Field id="input" label="Your breaking input" help={b ? bytes + " / " + b.maxInput + " bytes" : undefined} error={inputErr}>
            <textarea id="input" className="input mono" rows={3} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type the input you think breaks the rule" spellCheck={false} aria-describedby={inputErr ? "input-err" : "input-help"} />
          </Field>
          <Field id="hunter" label="Your address (the one that will reveal)" help="The seal is tied to this address, so a copied seal is useless to anyone else." error={addrErr}>
            <div className="input-row">
              <input id="hunter" className="input mono" value={hunter} onChange={(e) => setHunter(e.target.value.trim())} placeholder="g1…" spellCheck={false} autoComplete="off" />
              {adena && !wallet ? <button type="button" className="btn btn-secondary" onClick={() => connectWallet().catch(() => {})}><IconWallet width={16} height={16} />Use Adena</button> : null}
            </div>
          </Field>
          <MorphButton state={sealState} full icon={<IconSeal width={18} height={18} />} labels={{ idle: "Make seal", loading: "Hashing in your browser…", done: "Seal ready" }} onClick={makeSeal}
            disabled={!b || !input || !!inputErr || !isAddress(hunter)} reason={!input ? "Type an input first." : !isAddress(hunter) ? "Add the address that will reveal." : undefined} />
        </div>
      )}
      {ticket ? (
        <div className="surface panel stack-sm reveal-in">
          <p className="eyebrow">Your seal</p>
          <p className="mono hash">{ticket.seal}</p>
          <MorphButton state={saved ? "done" : "idle"} variant="secondary" full icon={<IconDownload width={18} height={18} />} labels={{ idle: "Download reveal ticket", loading: "Saving…", done: "Ticket saved" }} onClick={() => { downloadTicket(ticket); setSaved(true); }} />
          <MorphButton state={commitState} variant="break" full labels={{ idle: "Send seal with Adena", loading: "Waiting for Adena…", done: "Seal sent", error: "Send failed, try again" }} onClick={commit}
            disabled={!saved || !adena} reason={!saved ? "Save the ticket first. Without it you can't reveal." : !adena ? "Adena is a desktop browser extension. Use the gnokey command below instead." : undefined} />
          {err ? <ErrorLine>{err}</ErrorLine> : null}
          <CopyBox label="Or send it with gnokey" text={gnokeyCmd(net, HUB, "Commit", [String(ticket.bountyId), ticket.seal])} />
          {commitState === "done" ? <button type="button" className="btn btn-lg btn-primary" onClick={onDone}>Go to Reveal</button> : null}
        </div>
      ) : null}
    </section>
  );
}
