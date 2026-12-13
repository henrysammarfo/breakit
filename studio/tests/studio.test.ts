import { describe, expect, it } from "vitest";
import vectors from "../../tools/vectors.json";
import { sealHash, sealMessage } from "../src/lib/seal";
import { makeTicket, parseTicket } from "../src/lib/ticket";
import { parseQevalString } from "../src/lib/rpc";

describe("seal", () => {
  it("matches the Gno and Python vectors", async () => {
    for (const v of vectors) expect(await sealHash(v.chainId, v.hubPath, v.bountyId, v.hunter, v.input, v.salt)).toBe(v.seal);
  });
  it("counts input length in UTF-8 bytes", () => {
    expect(sealMessage("c", "h", 1, "u", "\u00e9", "s")).toBe("breakit/v1|c|h|1|u|2|\u00e9|s");
  });
});

describe("ticket", () => {
  it("round-trips and rejects edits", async () => {
    const v = vectors[0];
    const t = makeTicket({ chainId: v.chainId, hub: v.hubPath, bountyId: v.bountyId, hunter: v.hunter, input: v.input, salt: v.salt, seal: v.seal });
    expect((await parseTicket(JSON.stringify(t))).seal).toBe(v.seal);
    await expect(parseTicket(JSON.stringify({ ...t, input: "1" }))).rejects.toThrow(/changed/);
    await expect(parseTicket("nope")).rejects.toThrow(/JSON/);
    await expect(parseTicket(JSON.stringify({ ...t, salt: "zz" }))).rejects.toThrow(/salt/);
  });
});

describe("qeval parsing", () => {
  // Real reply recorded from a local gnodev chain running this hub (13 Dec 2026).
  const recorded = '("{\\"bounties\\":4,\\"broken\\":2,\\"totalPaid\\":4000000,\\"hub\\":\\"gno.land/r/x/breakit/v1\\"}" string)';
  it("decodes the Go-quoted string", () => {
    const o = JSON.parse(parseQevalString(recorded));
    expect(o.bounties).toBe(4);
    expect(o.totalPaid).toBe(4000000);
  });
  it("decodes escapes and bytes", () => {
    expect(parseQevalString('("a\\nb\\t\\u00e9\\xc3\\xa9" string)')).toBe("a\nb\t\u00e9\u00e9");
  });
});
