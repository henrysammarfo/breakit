import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AppProvider, useApp } from "./state";
import { TabBar, type Tab } from "./components/TabBar";
import { IconWallet, Mark } from "./components/Icons";
import { num, short } from "./lib/format";
import Bounties from "./pages/Bounties";
import Hunt from "./pages/Hunt";
import Reveal from "./pages/Reveal";
import Post from "./pages/Post";
import Hall from "./pages/Hall";

function readTab(): Tab {
  const h = location.hash.replace("#", "");
  return (["bounties", "hunt", "reveal", "post", "hall"].includes(h) ? h : "bounties") as Tab;
}

function Shell() {
  const { net, setNet, nets, height, wallet, connectWallet, adena } = useApp();
  const [tab, setTabState] = useState<Tab>(readTab());
  const [huntId, setHuntId] = useState<number>();
  useEffect(() => { const f = () => setTabState(readTab()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const setTab = (t: Tab) => { history.replaceState(null, "", "#" + t); setTabState(t); scrollTo({ top: 0 }); };
  const goHunt = (id: number) => { setHuntId(id); setTab("hunt"); };
  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#bounties" onClick={(e) => { e.preventDefault(); setTab("bounties"); }}><Mark /><span>BreakIt</span></a>
        <nav className="desk-tabs"><TabBar tab={tab} setTab={setTab} layoutId="desk-pill" /></nav>
        <div className="top-right">
          <label className="netpick">
            <span className="live-dot" aria-hidden="true" />
            <select aria-label="Network" value={net.id} onChange={(e) => setNet(e.target.value as typeof net.id)}>
              {nets.map((n) => <option key={n.id} value={n.id}>{n.label} · {n.chainId}</option>)}
            </select>
            <span className="num height" aria-live="polite">#{height ? num(height) : "…"}</span>
          </label>
          {adena ? (
            <button type="button" className="btn btn-sm btn-secondary wallet" onClick={() => connectWallet().catch(() => {})}>
              <IconWallet width={16} height={16} />{wallet ? short(wallet, 5) : "Connect"}
            </button>
          ) : null}
        </div>
      </header>
      <main className="page">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
            {tab === "bounties" && <Bounties onHunt={goHunt} />}
            {tab === "hunt" && <Hunt initialId={huntId} onDone={() => setTab("reveal")} />}
            {tab === "reveal" && <Reveal />}
            {tab === "post" && <Post />}
            {tab === "hall" && <Hall />}
          </motion.div>
        </AnimatePresence>
        <footer className="foot">
          <p>BreakIt guarantees where the money can go: to a proven break, or back to the funder after notice. It does not promise that an author's check is honest, so read the check before you hunt. Hunting costs gas. This code has not had an outside audit. Only fund what you can afford to lose.</p>
        </footer>
      </main>
      <nav className="mob-tabs"><TabBar tab={tab} setTab={setTab} layoutId="mob-pill" /></nav>
    </div>
  );
}

export default function App() {
  return <MotionConfig reducedMotion="user"><AppProvider><Shell /></AppProvider></MotionConfig>;
}
