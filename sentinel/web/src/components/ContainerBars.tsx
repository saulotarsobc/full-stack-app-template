import type { ContainerStat } from "../types";

interface Props {
  stats: ContainerStat[];
}

function mb(bytes: number): number {
  return Math.round(bytes / (1024 * 1024));
}

function level(ratio: number): string {
  if (ratio >= 0.95) return "crit";
  if (ratio >= 0.8) return "warn";
  return "ok";
}

function Bar({
  kind,
  ratio,
  value,
}: {
  kind: string;
  ratio: number;
  value: string;
}) {
  const pct = Math.max(0, Math.min(1, ratio)) * 100;
  return (
    <div className="bar-row">
      <span className="bar-kind">{kind}</span>
      <div className="track">
        <div className={`fill ${level(ratio)}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="bar-val">{value}</span>
    </div>
  );
}

export default function ContainerBars({ stats }: Props) {
  // agrupa por service (na ordem em que vierem, ja vem ordenado pelo backend)
  const groups: { name: string; items: ContainerStat[] }[] = [];
  for (const c of stats) {
    let g = groups.find((x) => x.name === c.shortService);
    if (!g) {
      g = { name: c.shortService, items: [] };
      groups.push(g);
    }
    g.items.push(c);
  }

  return (
    <section className="containers">
      <h2>Containers — uso ao vivo</h2>
      {groups.length === 0 && (
        <div className="muted">Nenhum container em execução.</div>
      )}
      {groups.map((g) => (
        <div className="group" key={g.name}>
          <div className="group-title">
            {g.name} <span className="muted">· {g.items.length} réplica(s)</span>
          </div>
          {g.items.map((c) => {
            const cpuRatio =
              c.cpusLimit > 0 ? c.cpuPercent / (c.cpusLimit * 100) : c.cpuPercent / 100;
            const cpuVal =
              `${(c.cpuPercent / 100).toFixed(2)}` +
              (c.cpusLimit > 0 ? ` / ${c.cpusLimit} vCPU` : " vCPU");
            const memRatio = c.memLimitBytes > 0 ? c.memBytes / c.memLimitBytes : 0;
            const memVal =
              `${mb(c.memBytes)}` +
              (c.memLimitBytes > 0 ? ` / ${mb(c.memLimitBytes)} MB` : " MB");
            return (
              <div className="cont" key={c.containerId}>
                <div className="cont-head">
                  <span className="cont-label">{c.label}</span>
                  <span className="muted mono">{c.containerId}</span>
                </div>
                <Bar kind="CPU" ratio={cpuRatio} value={cpuVal} />
                <Bar kind="RAM" ratio={memRatio} value={memVal} />
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
