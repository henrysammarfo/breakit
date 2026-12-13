export type NetId = "mainnet" | "testnet" | "local";
export interface Net { id: NetId; label: string; chainId: string; rpc: string; gnoweb: string; }
export const g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p_NS = "g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p";
export const HUB = "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/v1";
export const DEMOS_REALM = "gno.land/r/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos";
export const DEMOS_PKG = "gno.land/p/g13aewju833yapzephy5wk4kn6d5wxxuwuh7rn0p/breakit/demos";
export const NETS: Record<NetId, Net> = {
  mainnet: { id: "mainnet", label: "Mainnet", chainId: "gnoland-1", rpc: "https://rpc.gno.land:443", gnoweb: "https://gno.land" },
  testnet: { id: "testnet", label: "Testnet", chainId: "onyx-1", rpc: "https://rpc.onyx.testnets.gno.land:443", gnoweb: "https://onyx.testnets.gno.land" },
  local: { id: "local", label: "Local", chainId: "dev", rpc: "http://127.0.0.1:26657", gnoweb: "http://127.0.0.1:8888" },
};
export function gnowebPath(net: Net, pkg: string, suffix = ""): string {
  return net.gnoweb + "/" + pkg.replace(/^gno\.land\//, "") + suffix;
}
