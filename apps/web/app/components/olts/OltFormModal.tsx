"use client";

import {
  oltsControllerCreate,
  oltsControllerUpdate,
  type CreateOltDto,
  type CreateOltDtoBrand,
  type CreateOltDtoModel,
  type CreateOltDtoProtocol,
  type OltResponseDto,
} from "@syntor-isp/api-client";
import { useState } from "react";
import { getApiErrorMessage } from "../../lib/getApiErrorMessage";
import { BRAND_OPTIONS, MODEL_OPTIONS } from "../../lib/oltOptions";

type OltFormModalProps = {
  olt?: OltResponseDto | null;
  onClose: () => void;
  onSaved: (olt: OltResponseDto) => void;
};

type FormState = {
  name: string;
  brand: CreateOltDtoBrand;
  model: CreateOltDtoModel;
  host: string;
  port: string;
  protocol: CreateOltDtoProtocol;
  user: string;
  password: string;
  timeout: string;
};

const PROTOCOLS: CreateOltDtoProtocol[] = ["ssh", "telnet"];

function initialState(olt?: OltResponseDto | null): FormState {
  return {
    name: olt?.name ?? "",
    brand: olt?.brand ?? BRAND_OPTIONS[0].value,
    model: olt?.model ?? MODEL_OPTIONS[0].value,
    host: olt?.host ?? "",
    port: olt ? String(olt.port) : "22",
    protocol: olt?.protocol ?? "ssh",
    user: olt?.user ?? "",
    password: "",
    timeout: olt?.timeout != null ? String(olt.timeout) : "",
  };
}

export function OltFormModal({ olt, onClose, onSaved }: OltFormModalProps) {
  const isEdit = Boolean(olt);
  const [form, setForm] = useState<FormState>(() => initialState(olt));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload: CreateOltDto = {
      name: form.name.trim(),
      brand: form.brand,
      model: form.model,
      host: form.host.trim(),
      port: Number(form.port),
      protocol: form.protocol,
      user: form.user.trim(),
      password: form.password,
      timeout: form.timeout.trim() === "" ? null : Number(form.timeout),
    };

    try {
      const saved =
        isEdit && olt ? await oltsControllerUpdate(olt.id, payload) : await oltsControllerCreate(payload);
      onSaved(saved);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{isEdit ? "Editar OLT" : "Nova OLT"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            Nome
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </label>

          <div className="field-row">
            <label className="field">
              Fabricante
              <select value={form.brand} onChange={(e) => set("brand", e.target.value as CreateOltDtoBrand)}>
                {BRAND_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Modelo
              <select value={form.model} onChange={(e) => set("model", e.target.value as CreateOltDtoModel)}>
                {MODEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              Host
              <input value={form.host} onChange={(e) => set("host", e.target.value)} required />
            </label>
            <label className="field field-sm">
              Porta
              <input
                type="number"
                min={1}
                max={65535}
                value={form.port}
                onChange={(e) => set("port", e.target.value)}
                required
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field field-sm">
              Protocolo
              <select value={form.protocol} onChange={(e) => set("protocol", e.target.value as CreateOltDtoProtocol)}>
                {PROTOCOLS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className="field field-sm">
              Timeout (ms)
              <input
                type="number"
                min={1}
                placeholder="padrão"
                value={form.timeout}
                onChange={(e) => set("timeout", e.target.value)}
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              Usuário
              <input value={form.user} onChange={(e) => set("user", e.target.value)} required />
            </label>
            <label className="field">
              Senha
              <input
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder={isEdit ? "deixe em branco para não alterar" : undefined}
                required={!isEdit}
                autoComplete="new-password"
              />
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" disabled={saving}>
              {saving ? "Salvando…" : isEdit ? "Salvar" : "Criar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
