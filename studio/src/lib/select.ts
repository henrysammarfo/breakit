import type { Bounty } from "./types";

// Which bounty the detail card on the Bounties page shows.
// Deep links: ?bounty=N (keeps the #tab hash free) or #bounty-N.
export function readBountyFromUrl(search: string, hash: string): number | undefined {
  const q = new URLSearchParams(search).get("bounty");
  const h = /^#bounty-(\d+)$/.exec(hash)?.[1];
  const raw = q ?? h;
  if (raw == null || !/^\d+$/.test(raw)) return undefined;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

// The card shown before anyone picks a bounty: the lowest-id open bounty with a pot,
// else the first open one, else the first bounty. Unchanged from the original page.
export function defaultFeatured(bounties: Bounty[]): Bounty | undefined {
  const open = bounties.filter((b) => b.status !== "broken");
  return [...open].sort((a, b) => a.id - b.id).find((b) => b.pot > 0) ?? open[0] ?? bounties[0];
}

// A picked bounty wins if it exists in the live list; otherwise fall back to the default.
export function featuredBounty(bounties: Bounty[], selected: number | undefined): Bounty | undefined {
  const picked = selected == null ? undefined : bounties.find((b) => b.id === selected);
  return picked ?? defaultFeatured(bounties);
}

// URL for a picked bounty: sets ?bounty=N and drops a #bounty-N hash, keeps any #tab hash and other params.
export function bountyUrl(href: string, id: number): string {
  const u = new URL(href);
  u.searchParams.set("bounty", String(id));
  if (/^#bounty-\d+$/.test(u.hash)) u.hash = "";
  return u.pathname + u.search + u.hash;
}
