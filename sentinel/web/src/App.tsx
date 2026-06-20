import { useCallback, useEffect, useState } from "react";
import type { ServiceView } from "./types";
import { listServices } from "./api";
import ServiceRow from "./components/ServiceRow";

const POLL_MS = 3000;

export default function App() {
  const [services, setServices] = useState<ServiceView[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await listServices();
      setServices(data);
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
            <th>Uso (CPU / RAM)</th>
            <th>Escala</th>
            <th>Recursos (limites)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => (
            <ServiceRow
              key={svc.id}
              svc={svc}
              onError={setError}
              onDone={refresh}
            />
          ))}
          {loaded && services.length === 0 && (
            <tr>
              <td colSpan={7} className="muted center">
                Nenhum serviço encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <footer className="muted">
        Atualiza a cada {POLL_MS / 1000}s · {services.length} serviço(s)
      </footer>
    </div>
  );
}
