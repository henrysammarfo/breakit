import type { Net } from "./net";

// Decodes the value vm/qeval returns for a string result: ("..." string)
// The inner text is a Go-quoted string literal.
export function parseQevalString(raw: string): string {
  const m = raw.match(/^\("([\s\S]*)" string\)\s*$/);
  if (!m) throw new Error("Unexpected reply from the chain");
  return unquoteGo(m[1]);
}

export function unquoteGo(s: string): string {
  let out = "";
  const bytes: number[] = [];
  const flush = () => { if (bytes.length) { out += new TextDecoder().decode(new Uint8Array(bytes)); bytes.length = 0; } };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c !== "\\") { flush(); out += c; continue; }
    const n = s[++i];
    if (n === "x") { bytes.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; continue; }
    if (/[0-7]/.test(n)) { bytes.push(parseInt(s.slice(i, i + 3), 8)); i += 2; continue; }
    flush();
    if (n === "u") { out += String.fromCodePoint(parseInt(s.slice(i + 1, i + 5), 16)); i += 4; }
    else if (n === "U") { out += String.fromCodePoint(parseInt(s.slice(i + 1, i + 9), 16)); i += 8; }
    else out += ({ n: "\n", t: "\t", r: "\r", a: "\x07", b: "\b", f: "\f", v: "\v", "\\": "\\", "\"": "\"", "'": "'" } as Record<string, string>)[n] ?? n;
  }
  flush();
  return out;
}

function b64(s: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(s)));
}
function unb64(s: string): string {
  const bin = atob(s);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export async function abciQuery(net: Net, path: string, data: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(net.rpc, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal,
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path, data: b64(data) } }),
  });
  if (!res.ok) throw new Error("The node replied " + res.status);
  const j = await res.json();
  const base = j?.result?.response?.ResponseBase;
  if (!base) throw new Error("No reply from the node");
  if (base.Error) throw new Error(base.Log ? String(base.Log).split("\n")[0] : "Query failed");
  return base.Data ? unb64(base.Data) : "";
}

export async function qevalJSON<T>(net: Net, expr: string, signal?: AbortSignal): Promise<T> {
  const raw = await abciQuery(net, "vm/qeval", expr, signal);
  return JSON.parse(parseQevalString(raw)) as T;
}

export async function latestHeight(net: Net, signal?: AbortSignal): Promise<number> {
  const res = await fetch(net.rpc + "/status", { signal });
  const j = await res.json();
  return Number(j?.result?.sync_info?.latest_block_height ?? 0);
}
