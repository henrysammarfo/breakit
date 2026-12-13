import { useApp } from "../state";
import { gnowebPath, HUB } from "../lib/net";
import { ErrorLine, Skeleton } from "../components/ui";

export function LoadState() {
  const { loadError, net } = useApp();
  if (!loadError) return (
    <div className="stack-sm lstate" aria-busy="true">
      <Skeleton h={220} r={20} /><Skeleton h={64} r={16} /><Skeleton h={64} r={16} />
    </div>
  );
  const parked = /not found|invalid package|unknown package|InvalidPackage/i.test(loadError);
  return (
    <div className="surface panel">
      <p className="eyebrow">Can't read the hub on {net.label}</p>
      {parked ? <p className="lead-sm">The BreakIt hub isn't readable on {net.label} yet. New packages on Gno.land wait for the network's package review before they run.</p> : <ErrorLine>{loadError}</ErrorLine>}
      <a className="link" href={gnowebPath(net, HUB)} target="_blank" rel="noreferrer">Open the hub on gnoweb</a>
    </div>
  );
}
