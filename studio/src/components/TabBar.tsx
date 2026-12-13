import { motion } from "motion/react";
import { IconBounties, IconHall, IconHunt, IconPost, IconReveal } from "./Icons";
export type Tab = "bounties" | "hunt" | "reveal" | "post" | "hall";
export const TABS: { id: Tab; label: string; Icon: typeof IconBounties }[] = [
  { id: "bounties", label: "Bounties", Icon: IconBounties },
  { id: "hunt", label: "Hunt", Icon: IconHunt },
  { id: "reveal", label: "Reveal", Icon: IconReveal },
  { id: "post", label: "Post", Icon: IconPost },
  { id: "hall", label: "Hall", Icon: IconHall },
];
// Bottom tab bar for phones (five tabs). Desktop uses the nav pill in the hero.
export function TabBar({ tab, setTab, layoutId }: { tab: Tab; setTab: (t: Tab) => void; layoutId: string }) {
  return (
    <div role="tablist" aria-label="Sections" className="tabs">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} role="tab" aria-selected={tab === id} className={"tab" + (tab === id ? " on" : "")} onClick={() => setTab(id)} type="button">
          {tab === id ? <motion.span layoutId={layoutId} className="tab-pill" transition={{ type: "spring", visualDuration: 0.25, bounce: 0.15 }} /> : null}
          <Icon width={22} height={22} /><span>{label}</span>
        </button>
      ))}
    </div>
  );
}
