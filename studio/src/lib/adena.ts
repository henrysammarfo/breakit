import type { Net } from "./net";

interface AdenaResp { code: number; status: string; message?: string; data?: { hash?: string; height?: string } & Record<string, unknown>; }
interface Adena {
  AddEstablish(name: string): Promise<AdenaResp>;
  GetAccount(): Promise<AdenaResp & { data?: { address?: string; chainId?: string } }>;
  DoContract(tx: { messages: { type: string; value: Record<string, unknown> }[]; memo?: string; networkInfo?: { chainId: string; rpcUrl: string } }): Promise<AdenaResp>;
}
declare global { interface Window { adena?: Adena } }

export const hasAdena = () => typeof window !== "undefined" && !!window.adena;

export async function connect(): Promise<string> {
  const a = window.adena;
  if (!a) throw new Error("Adena isn't installed in this browser.");
  await a.AddEstablish("BreakIt Studio");
  const acc = await a.GetAccount();
  const addr = acc.data?.address;
  if (!addr) throw new Error(acc.message || "Adena didn't share an account.");
  return addr;
}

export async function call(net: Net, caller: string, pkgPath: string, func: string, args: string[], send = ""): Promise<string> {
  const a = window.adena;
  if (!a) throw new Error("Adena isn't installed in this browser.");
  const r = await a.DoContract({
    messages: [{ type: "/vm.m_call", value: { caller, send, pkg_path: pkgPath, func, args } }],
    memo: "breakit",
    networkInfo: { chainId: net.chainId, rpcUrl: net.rpc },
  });
  if (r.status !== "success") throw new Error(r.message || "The wallet didn't send it.");
  return String(r.data?.hash ?? "");
}

export function gnokeyCmd(net: Net, pkgPath: string, func: string, args: string[], send = ""): string {
  const q = (s: string) => "'" + s.replace(/'/g, "'\\''") + "'";
  return ["gnokey maketx call", "-pkgpath " + pkgPath, "-func " + func, ...args.map((x) => "-args " + q(x)),
    send ? "-send " + send : "", "-gas-fee 1000000ugnot -gas-wanted 150000000", "-broadcast -chainid " + net.chainId,
    "-remote " + net.rpc, "YOUR_KEY"].filter(Boolean).join(" \\\n  ");
}
