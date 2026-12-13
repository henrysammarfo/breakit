import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { AppProvider } from "./state";
import { TabBar, type Tab } from "./components/TabBar";
import Hero, { type HeroMeta } from "./components/Hero";
import { jumpTop, reducedMotion, setUnit, startLenis } from "./lib/motion";
import Bounties from "./pages/Bounties";
import Hunt from "./pages/Hunt";
import Reveal from "./pages/Reveal";
import Post from "./pages/Post";
import Hall from "./pages/Hall";

const TAB_IDS: Tab[] = ["bounties", "hunt", "reveal", "post", "hall"];
function readTab(): Tab {
  const h = location.hash.replace("#", "");
  return (TAB_IDS as string[]).includes(h) ? (h as Tab) : "bounties";
}

const META: Record<Tab, HeroMeta> = {
  bounties: { l1: "Break the rule.", l2: "Get paid.", p: "Authors lock GNOT behind a public rule. Find an input that breaks it and the chain pays you. No judge, no admin key.", cta: { text: "Hunt a bounty", to: "hunt" } },
  hunt: { l1: "Find the break.", l2: "Seal it first.", p: "Your input and salt are hashed here in your browser. Nothing leaves this page until you send the seal." },
  reveal: { l1: "Prove it.", l2: "Get paid.", p: "Load your ticket. Once your seal is in an earlier block, reveal it and the chain runs the check." },
  post: { l1: "Post a bounty.", l2: "Fund the rule.", p: "Write a tiny check that says when your rule is broken, register it from a small realm, then fund it." },
  hall: { l1: "Rules that", l2: "broke.", p: "Every one of these is a public proof: the input, the finder and the block, kept on chain for good." },
};

function Shell() {
  const [tab, setTabState] = useState<Tab>(readTab());
  const [huntId, setHuntId] = useState<number>();
  useEffect(() => {
    setUnit();
    const onResize = () => setUnit();
    addEventListener("resize", onResize);
    startLenis();
    if (!reducedMotion()) document.documentElement.classList.add("anim");
    return () => removeEventListener("resize", onResize);
  }, []);
  useEffect(() => { const f = () => setTabState(readTab()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const setTab = (t: Tab) => { history.replaceState(null, "", "#" + t); setTabState(t); jumpTop(); };
  const goHunt = (id: number) => { setHuntId(id); setTab("hunt"); };
  return (
    <div className="nw" data-page={tab}>
      <Hero tab={tab} setTab={setTab} meta={META[tab]} />
      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}>
            {tab === "bounties" && <Bounties onHunt={goHunt} go={setTab} />}
            {tab === "hunt" && <Hunt initialId={huntId} onDone={() => setTab("reveal")} />}
            {tab === "reveal" && <Reveal />}
            {tab === "post" && <Post />}
            {tab === "hall" && <Hall />}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="dp foot">
        <p>BreakIt guarantees where the money can go: to a proven break, or back to the funder after notice. It does not promise that an author's check is honest, so read the check before you hunt. Hunting costs gas. This code has not had an outside audit. Only fund what you can afford to lose.</p>
      </footer>
      <nav className="mob-tabs" aria-label="Sections"><TabBar tab={tab} setTab={setTab} layoutId="mob-pill" /></nav>
    </div>
  );
}

export default function App() {
  return <MotionConfig reducedMotion="user"><AppProvider><Shell /></AppProvider></MotionConfig>;
}
