// Same bytes as rule.SealMessage / rule.SealHash in the Gno package.
export function sealMessage(chainId: string, hubPath: string, bountyId: number, hunter: string, input: string, saltHex: string): string {
  const len = new TextEncoder().encode(input).length;
  return "breakit/v1|" + chainId + "|" + hubPath + "|" + bountyId + "|" + hunter + "|" + len + "|" + input + "|" + saltHex;
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sealHash(chainId: string, hubPath: string, bountyId: number, hunter: string, input: string, saltHex: string): Promise<string> {
  const msg = new TextEncoder().encode(sealMessage(chainId, hubPath, bountyId, hunter, input, saltHex));
  const d = await crypto.subtle.digest("SHA-256", msg);
  return toHex(new Uint8Array(d));
}

export function newSalt(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return toHex(b);
}

export const isSalt = (s: string) => /^[0-9a-f]{64}$/.test(s);
export const isAddress = (s: string) => /^g1[02-9ac-hj-np-z]{38}$/.test(s);
