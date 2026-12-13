export interface Finding { hunter: string; sealHeight: number; revealHeight: number; input: string; inputHex: string; crashed: boolean; }
export interface Bounty {
  id: number; title: string; rule: string; sourceRef: string; registrar: string;
  status: "open" | "settling" | "broken"; pot: number; funders: number; openSeals: number; held: number;
  crashCounts: boolean; maxInput: number; noticeBlocks: number; createdHeight: number; settleAt: number;
  provisional?: Finding; winner?: Finding; paid?: number; paidHeight?: number;
}
export interface Stats { bounties: number; broken: number; totalPaid: number; totalHeld: number; realmBalance: number; height: number; hub: string; }
export interface SealStatus { exists: boolean; hunter?: string; height?: number; }
