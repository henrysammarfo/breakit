import { motion, useReducedMotion } from "motion/react";
import type { Bounty } from "../lib/types";
import { gnot, num, short } from "../lib/format";

// Signature moment: each bounty is a glass card with its rule in big type.
// When a rule breaks, the card splits along a fracture and the breaking
// input is shown on its own line under the card. Reduced motion shows a still cracked card.
// The fracture runs down a narrow strip on the right edge, clear of the text column.
const CRACK_L = "polygon(0 0, 90% 0, 87.5% 18%, 91% 34%, 86.5% 52%, 90.5% 68%, 87% 84%, 89% 100%, 0 100%)";
const CRACK_R = "polygon(90% 0, 100% 0, 100% 100%, 89% 100%, 87% 84%, 90.5% 68%, 86.5% 52%, 91% 34%, 87.5% 18%)";
const CRACK_PATH = "M90 0 L87.5 18 L91 34 L86.5 52 L90.5 68 L87 84 L89 100";

export function RuleCard({ b, big, animate = true }: { b: Bounty; big?: boolean; animate?: boolean }) {
  const reduce = useReducedMotion();
  const broken = b.status === "broken";
  const win = b.winner ?? b.provisional;
  const face = (
    <div className="rule-face">
      <div className="rule-top">
        <span className="eyebrow">Bounty #{b.id}</span>
        <StatusPill status={b.status} />
      </div>
      <p className="rule-text">{b.rule}</p>
      <div className="rule-meta">
        <div><span className="eyebrow">{broken ? "Paid" : "Pot"}</span><strong className="num">{gnot(broken ? b.paid ?? 0 : b.pot)} <small>GNOT</small></strong></div>
        <div><span className="eyebrow">Reveals that held</span><strong className="num">{num(b.held)}</strong></div>
        <div><span className="eyebrow">Open seals</span><strong className="num">{num(b.openSeals)}</strong></div>
      </div>
      <p className="rule-title">{b.title}{b.crashCounts ? <span className="tag">crash counts</span> : null}</p>
    </div>
  );
  if (!broken) {
    return <article className={"rule-card" + (big ? " big" : "") + (b.status === "settling" ? " settling" : "")}>{face}</article>;
  }
  const still = reduce || !animate;
  const split = { duration: 0.9, ease: [0.77, 0, 0.175, 1] as const, delay: 0.35 };
  return (
    <article className={"rule-card cracked" + (big ? " big" : "")} aria-label={"Bounty " + b.id + ", broken"}>
      <div className="crack-glow" aria-hidden="true" />
      <motion.div className="rule-half" style={{ clipPath: CRACK_L }} initial={still ? false : { x: 0, y: 0 }} animate={{ x: -4, y: 1 }} transition={split}>{face}</motion.div>
      <motion.div className="rule-half" aria-hidden="true" style={{ clipPath: CRACK_R }} initial={still ? false : { x: 0, y: 0 }} animate={{ x: 6, y: -2 }} transition={split}>{face}</motion.div>
      <svg className="crack-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <motion.path d={CRACK_PATH} initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }} />
      </svg>
      {win ? <p className="crack-input"><span className="eyebrow">Breaking input</span><code className="num">{win.input}</code></p> : null}
      {win ? <p className="crack-caption num">Broken by {short(win.hunter)} · sealed at block {num(win.sealHeight)}{win.crashed ? " · the check crashed" : ""}</p> : null}
    </article>
  );
}

export function StatusPill({ status }: { status: Bounty["status"] }) {
  const text = status === "open" ? "Holding" : status === "settling" ? "Broken · settling" : "Broken · paid";
  return <span className={"pill pill-" + status}><i />{text}</span>;
}
