import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { HUB, NETS, type Net, type NetId } from "./lib/net";
import { latestHeight, qevalJSON } from "./lib/rpc";
import type { Bounty, Stats } from "./lib/types";
import { connect, hasAdena } from "./lib/adena";

interface Ctx {
  net: Net; setNet: (id: NetId) => void; nets: Net[];
  height: number; stats?: Stats; bounties?: Bounty[]; loadError?: string; refresh: () => void;
  wallet?: string; connectWallet: () => Promise<void>; walletError?: string; adena: boolean;
}
const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("no ctx"); return c; };

function pickInitial(): NetId | undefined {
  const q = new URLSearchParams(location.search).get("net");
  if (q === "mainnet" || q === "testnet" || (q === "local" && import.meta.env.DEV)) return q;
  return undefined;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const nets = [NETS.mainnet, NETS.testnet, ...(import.meta.env.DEV ? [NETS.local] : [])];
  const [netId, setNetId] = useState<NetId | undefined>(pickInitial());
  const [height, setHeight] = useState(0);
  const [stats, setStats] = useState<Stats>();
  const [bounties, setBounties] = useState<Bounty[]>();
  const [loadError, setLoadError] = useState<string>();
  const [wallet, setWallet] = useState<string>();
  const [walletError, setWalletError] = useState<string>();
  const [tick, setTick] = useState(0);
  const net = NETS[netId ?? "testnet"];

  // Default network: mainnet once the hub is live there, else testnet.
  useEffect(() => {
    if (netId) return;
    const ac = new AbortController();
    qevalJSON<Stats>(NETS.mainnet, HUB + ".Stats()", ac.signal).then(() => setNetId("mainnet")).catch(() => { if (!ac.signal.aborted) setNetId("testnet"); });
    return () => ac.abort();
  }, [netId]);

  useEffect(() => {
    if (!netId) return;
    const ac = new AbortController();
    const load = async () => {
      try {
        const [h, s, list] = await Promise.all([
          latestHeight(net, ac.signal),
          qevalJSON<Stats>(net, HUB + ".Stats()", ac.signal),
          qevalJSON<Bounty[]>(net, HUB + ".ListBounties(0, 50, \"\")", ac.signal),
        ]);
        setHeight(h); setStats(s); setBounties(list); setLoadError(undefined);
      } catch (e) {
        if (ac.signal.aborted) return;
        setLoadError(e instanceof Error ? e.message : String(e));
        latestHeight(net, ac.signal).then(setHeight).catch(() => {});
      }
    };
    load();
    const id = window.setInterval(load, 10000);
    return () => { ac.abort(); clearInterval(id); };
  }, [netId, tick]);

  const setNet = (id: NetId) => { setStats(undefined); setBounties(undefined); setLoadError(undefined); setNetId(id); };
  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const connectWallet = async () => {
    setWalletError(undefined);
    try { setWallet(await connect()); } catch (e) { setWalletError(e instanceof Error ? e.message : String(e)); throw e; }
  };
  return <C.Provider value={{ net, setNet, nets, height, stats, bounties, loadError, refresh, wallet, connectWallet, walletError, adena: hasAdena() }}>{children}</C.Provider>;
}
