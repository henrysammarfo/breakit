// Custom BreakIt icon set: 1.6px strokes on a 24 grid, rounded joins,
// one fracture motif shared across the set.
import type { SVGProps } from "react";
type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({ width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p });
export const IconBounties = (p: P) => (<svg {...base(p)}><rect x="3.5" y="4" width="17" height="16" rx="4" /><path d="M12 4l-1.6 5.2 2.8 1.4L11 20" /></svg>);
export const IconHunt = (p: P) => (<svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /><path d="M11 7.5v2M11 12.5v2M7.5 11h2M12.5 11h2" /></svg>);
export const IconReveal = (p: P) => (<svg {...base(p)}><path d="M7 10V7.5a5 5 0 0 1 9.6-1.9" /><rect x="4.5" y="10" width="15" height="10" rx="3" /><path d="M12 13.5v3" /></svg>);
export const IconPost = (p: P) => (<svg {...base(p)}><path d="M5 19h14" /><path d="M8 15.5l8.6-8.6a1.9 1.9 0 0 1 2.7 2.7L10.7 18.2 7 19l1-3.5z" /></svg>);
export const IconHall = (p: P) => (<svg {...base(p)}><path d="M7 4.5h10v4a5 5 0 0 1-10 0z" /><path d="M7 6.5H4.5a3 3 0 0 0 3 4M17 6.5h2.5a3 3 0 0 1-3 4" /><path d="M12 13.5V17M8.5 20h7" /></svg>);
export const IconCopy = (p: P) => (<svg {...base(p)}><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></svg>);
export const IconCheck = (p: P) => (<svg {...base(p)}><path d="M5 12.5l4.2 4.2L19 7" /></svg>);
export const IconDownload = (p: P) => (<svg {...base(p)}><path d="M12 4.5v10M7.5 10.5L12 15l4.5-4.5" /><path d="M5 19.5h14" /></svg>);
export const IconUpload = (p: P) => (<svg {...base(p)}><path d="M12 15V5M7.5 9.5L12 5l4.5 4.5" /><path d="M5 19.5h14" /></svg>);
export const IconSeal = (p: P) => (<svg {...base(p)}><circle cx="12" cy="10" r="5.5" /><path d="M9 14.8L8 20.5l4-2 4 2-1-5.7" /><path d="M10 10l1.4 1.4L14.2 8.6" /></svg>);
export const IconWallet = (p: P) => (<svg {...base(p)}><path d="M4.5 7.5a2.5 2.5 0 0 1 2.5-2.5h9.5v3" /><rect x="4.5" y="7.5" width="15" height="11.5" rx="3" /><circle cx="15.5" cy="13.2" r="1.2" fill="currentColor" stroke="none" /></svg>);
export const IconArrow = (p: P) => (<svg {...base(p)}><path d="M5 12h13M13 7l5 5-5 5" /></svg>);
export const IconExternal = (p: P) => (<svg {...base(p)}><path d="M13.5 5H19v5.5M19 5l-8 8" /><path d="M17 14v3.5A1.5 1.5 0 0 1 15.5 19h-9A1.5 1.5 0 0 1 5 17.5v-9A1.5 1.5 0 0 1 6.5 7H10" /></svg>);
export const IconShield = (p: P) => (<svg {...base(p)}><path d="M12 3.5l7 2.8v5.2c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6.3z" /><path d="M12.6 7.5l-1.4 4.2 2 .9-1.1 3.9" /></svg>);
export const IconPulse = (p: P) => (<svg {...base(p)}><path d="M3.5 12h4l2-5 4 10 2-5h5" /></svg>);
export const Mark = (p: P) => (<svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" {...p}><rect width="32" height="32" rx="9" fill="var(--surface-2)" /><path d="M9 7h9.5a5 5 0 0 1 2.6 9.3A5.2 5.2 0 0 1 19 26H9z" fill="none" stroke="var(--fg)" strokeWidth="2.4" strokeLinejoin="round" /><path d="M15 6l-2.2 8.2 4 1.6L14 26" fill="none" stroke="var(--break)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
