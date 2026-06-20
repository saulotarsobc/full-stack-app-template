"use client";

import {
  configureApiClient,
  oltsControllerFindAll,
  oltsControllerRemove,
  type OltResponseDto,
} from "@syntor-isp/api-client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OltFormModal } from "../components/olts/OltFormModal";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import { BRAND_LABELS, MODEL_LABELS } from "../lib/oltOptions";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
configureApiClient({ baseURL: API_URL });

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("pt-BR");
}

export default function OltsPage() {
  const [olts, setOlts] = useState<OltResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // controle dos modais por estado booleano / entidade em edição
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editOlt, setEditOlt] = useState<OltResponseDto | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setOlts(await oltsControllerFindAll());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function handleSaved(saved: OltResponseDto) {
    setOlts((prev) => {
      const exists = prev.some((o) => o.id === saved.id);
      return exists ? prev.map((o) => (o.id === saved.id ? saved : o)) : [...prev, saved];
    });
    setShowCreateModal(false);
    setEditOlt(null);
  }

  async function handleRemove(olt: OltResponseDto) {
    if (!window.confirm(`Remover a OLT "${olt.name}"?`)) return;
    setRemovingId(olt.id);
    setError(null);
    try {
      await oltsControllerRemove(olt.id);
      setOlts((prev) => prev.filter((o) => o.id !== olt.id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>OLTs</h1>
          <p className="muted">Inventário de OLTs cadastradas.</p>
        </div>
        <div className="page-actions">
          <Link className="btn-ghost" href="/">
            ← Tarefas
          </Link>
          <button onClick={() => setShowCreateModal(true)}>Nova OLT</button>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Fabricante</th>
              <th>Modelo</th>
              <th>Host</th>
              <th>Protocolo</th>
              <th>Credencial</th>
              <th>Criada em</th>
              <th aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={`sk-${i}`}>
                  {Array.from({ length: 8 }).map((__, j) => (
                    <td key={j}>
                      <span className="skeleton" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && olts.length === 0 && (
              <tr>
                <td colSpan={8} className="empty">
                  Nenhuma OLT cadastrada.
                </td>
              </tr>
            )}

            {!loading &&
              olts.map((olt) => (
                <tr key={olt.id}>
                  <td>{olt.name}</td>
                  <td>{BRAND_LABELS[olt.brand]}</td>
                  <td>{MODEL_LABELS[olt.model]}</td>
                  <td className="mono">
                    {olt.host}:{olt.port}
                  </td>
                  <td>
                    <span className="tag">{olt.protocol}</span>
                  </td>
                  <td className="mono">{olt.credential_ref}</td>
                  <td>{formatDate(olt.created_at)}</td>
                  <td className="row-actions">
                    <button type="button" className="btn-ghost" onClick={() => setEditOlt(olt)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      disabled={removingId === olt.id}
                      onClick={() => void handleRemove(olt)}
                    >
                      {removingId === olt.id ? "Removendo…" : "Excluir"}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && <OltFormModal onClose={() => setShowCreateModal(false)} onSaved={handleSaved} />}
      {editOlt && <OltFormModal olt={editOlt} onClose={() => setEditOlt(null)} onSaved={handleSaved} />}
    </main>
  );
}
