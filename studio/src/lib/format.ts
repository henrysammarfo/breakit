export function gnot(ugnot: number): string {
  const v = ugnot / 1e6;
  return v.toLocaleString("en-US", { maximumFractionDigits: 6 });
}
export function short(addr: string, n = 6): string {
  return addr.length > n * 2 + 1 ? addr.slice(0, n) + "…" + addr.slice(-4) : addr;
}
export function num(n: number): string { return n.toLocaleString("en-US"); }
