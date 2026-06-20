import { useState } from "react";
import type { ServiceView } from "../types";
import { scaleService, updateResources, restartService } from "../api";

interface Props {
  svc: ServiceView;
  onError: (msg: string) => void;
  onDone: () => void;
}

const MIN_REPLICAS = 1;

function fmtMB(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

export default function ServiceRow({ svc, onError, onDone }: Props) {
  const [replicas, setReplicas] = useState<string>(
    svc.replicas != null ? String(svc.replicas) : "",
  );
  const [cpus, setCpus] = useState<string>(svc.cpus ? String(svc.cpus) : "");
  const [memory, setMemory] = useState<string>(
    svc.memoryMb ? `${svc.memoryMb}M` : "",
  );
  const [busy, setBusy] = useState(false);

  const isReplicated = svc.mode === "replicated";

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
      onDone();
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const desired = svc.replicas ?? 0;
  const converged = isReplicated && svc.runningTasks === desired;
  const replicasNum = Number(replicas);
  const scaleInvalid = replicas === "" || replicasNum < MIN_REPLICAS;

  return (
    <tr>
      <td className="muted">{svc.stack || "—"}</td>
      <td>
        <div className="name">{svc.name}</div>
        <div className="muted img">{svc.image}</div>
      </td>
      <td>
        {isReplicated ? (
          <span className={converged ? "badge ok" : "badge warn"}>
            {svc.runningTasks}/{desired}
          </span>
        ) : (
          <span className="badge">{svc.mode}</span>
        )}
      </td>
      <td>
        <div className="usage">
          <span>{svc.cpuPercent.toFixed(1)}%</span>
          <span className="muted">
            {fmtMB(svc.memBytes)}
            {svc.memoryMb > 0 && <span className="muted"> / {svc.memoryMb} MB</span>}
          </span>
        </div>
      </td>
      <td>
        {isReplicated ? (
          <div className="inline">
            <input
              type="number"
              min={MIN_REPLICAS}
              value={replicas}
              disabled={busy}
              onChange={(e) => setReplicas(e.target.value)}
            />
            <button
              disabled={busy || scaleInvalid}
              title={scaleInvalid ? `mínimo de ${MIN_REPLICAS} réplica` : ""}
              onClick={() => run(() => scaleService(svc.name, replicasNum))}
            >
              Escalar
            </button>
          </div>
        ) : (
          <span className="muted">—</span>
        )}
      </td>
      <td>
        <div className="inline">
          <input
            className="sm"
            placeholder="cpus"
            value={cpus}
            disabled={busy}
            onChange={(e) => setCpus(e.target.value)}
          />
          <input
            className="sm"
            placeholder="mem (256M)"
            value={memory}
            disabled={busy}
            onChange={(e) => setMemory(e.target.value)}
          />
          <button
            disabled={busy}
            onClick={() => run(() => updateResources(svc.name, cpus, memory))}
          >
            Aplicar
          </button>
        </div>
      </td>
      <td>
        <button
          className="ghost"
          disabled={busy}
          onClick={() => run(() => restartService(svc.name))}
        >
          Restart
        </button>
      </td>
    </tr>
  );
}
