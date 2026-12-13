import { isAddress, isSalt, sealHash } from "./seal";

// The Reveal Ticket is the hunter's secret. It is a file they keep. The
// Studio never stores it in the browser.
export interface Ticket { v: 1; chainId: string; hub: string; bountyId: number; hunter: string; input: string; salt: string; seal: string; }

export function makeTicket(t: Omit<Ticket, "v">): Ticket { return { v: 1, ...t }; }

export async function parseTicket(text: string): Promise<Ticket> {
  let o: unknown;
  try { o = JSON.parse(text); } catch { throw new Error("That isn't a reveal ticket (not valid JSON)."); }
  const t = o as Partial<Ticket>;
  if (t.v !== 1 || typeof t.chainId !== "string" || typeof t.hub !== "string" || typeof t.bountyId !== "number" ||
      typeof t.hunter !== "string" || typeof t.input !== "string" || typeof t.salt !== "string" || typeof t.seal !== "string") {
    throw new Error("This ticket is missing fields.");
  }
  if (!isAddress(t.hunter)) throw new Error("The hunter address in this ticket is not a valid g1 address.");
  if (!isSalt(t.salt)) throw new Error("The salt in this ticket is not 64 hex characters.");
  const again = await sealHash(t.chainId, t.hub, t.bountyId, t.hunter, t.input, t.salt);
  if (again !== t.seal) throw new Error("This ticket has been changed: its seal no longer matches its input.");
  return t as Ticket;
}

export function downloadTicket(t: Ticket) {
  const blob = new Blob([JSON.stringify(t, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "breakit-ticket-" + t.chainId + "-bounty" + t.bountyId + "-" + t.seal.slice(0, 8) + ".json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
