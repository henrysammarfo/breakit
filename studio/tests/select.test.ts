import { describe, expect, it } from "vitest";
import type { Bounty } from "../src/lib/types";
import { bountyUrl, featuredBounty, readBountyFromUrl } from "../src/lib/select";

// Shapes match the live onyx-1 list: bounty 1 broken and paid, bounty 4 open with the pot.
const mk = (id: number, status: Bounty["status"], pot: number): Bounty => ({
  id, title: "t" + id, rule: "r", sourceRef: "", registrar: "", status, pot, funders: 1, openSeals: 0, held: 0,
  crashCounts: false, maxInput: 64, noticeBlocks: 0, createdHeight: 0, settleAt: 0,
});
const list = [mk(1, "broken", 0), mk(2, "broken", 0), mk(3, "open", 0), mk(4, "open", 1000000)];

describe("selecting a bounty on the Bounties page", () => {
  it("shows the picked bounty, reads ?bounty=N and #bounty-N, and falls back to the default card", () => {
    expect(featuredBounty(list, undefined)?.id).toBe(4);
    expect(featuredBounty(list, 1)?.id).toBe(1);
    expect(featuredBounty(list, 3)?.id).toBe(3);
    expect(featuredBounty(list, 99)?.id).toBe(4);
    expect(readBountyFromUrl("?bounty=1", "")).toBe(1);
    expect(readBountyFromUrl("", "#bounty-1")).toBe(1);
    expect(readBountyFromUrl("?net=testnet&bounty=2", "#bounties")).toBe(2);
    expect(readBountyFromUrl("", "#hall")).toBeUndefined();
    expect(readBountyFromUrl("?bounty=abc", "")).toBeUndefined();
    expect(readBountyFromUrl("?bounty=0", "")).toBeUndefined();
    expect(bountyUrl("https://x.test/?net=testnet#bounty-3", 1)).toBe("/?net=testnet&bounty=1");
    expect(bountyUrl("https://x.test/#bounties", 1)).toBe("/?bounty=1#bounties");
  });
});
