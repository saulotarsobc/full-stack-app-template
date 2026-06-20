import { useCallback, useEffect, useState } from "react";
import type { ServiceView, ContainerStat } from "./types";
import { listServices, listContainers } from "./api";
import ServiceRow from "./components/ServiceRow";
import ContainerBars from "./components/ContainerBars";

const POLL_MS = 2500;

export default function App() {
  const [services, setServices] = useState<ServiceView[]>([]);
  const [containers, setContainers] = useState<ContainerStat[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [svcs, conts] = await Promise.all([listServices(), listContainers()]);
      setServices(svcs);
      setContainers(conts);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <div className="app">
      <header>
        <h1>
          <span className="logo">◆</span> Sentinel
        </h1>
        <span className="sub">control plane · docker swarm</span>
        <button className="ghost refresh" onClick={refresh}>
          Atualizar
        </button>
      </header>

      {error && <div className="error">{error}</div>}

      <table>
        <thead>
          <tr>
            <th>Stack</th>
            <th>Serviço</th>
            <th>Réplicas</th>
            <th>Escala</th>
            <th>Recursos (limites)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => (
            <ServiceRow key={svc.id} svc={svc} onError={setError} onDone={refresh} />
          ))}
          {loaded && services.length === 0 && (
            <tr>
              <td colSpan={6} className="muted center">
                Nenhum serviço encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <ContainerBars stats={containers} />

      <footer className="muted">
        Atualiza a cada {POLL_MS / 1000}s · {services.length} serviço(s) ·{" "}
        {containers.length} container(s)
      </footer>
    </div>
  );
}
