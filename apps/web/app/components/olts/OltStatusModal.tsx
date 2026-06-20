"use client";

import type { OltResponseDto, OltStatusResponseDto } from "@syntor-isp/api-client";

type OltStatusModalProps = {
  olt: OltResponseDto;
  data: OltStatusResponseDto;
  onClose: () => void;
};

export function OltStatusModal({ olt, data, onClose }: OltStatusModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Status — {olt.name}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>

        <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 16px", fontSize: 13 }}>
          <dt style={{ color: "#8a9099" }}>Uptime</dt>
          <dd style={{ margin: 0 }}>{data.uptime || "—"}</dd>

          <dt style={{ color: "#8a9099" }}>Temperatura</dt>
          <dd style={{ margin: 0 }}>{data.temperatureReading || "—"}</dd>
        </dl>

        {data.temperatureSensors.length > 0 && (
          <>
            <p
              style={{
                fontSize: 11,
                color: "#8a9099",
                margin: "14px 0 6px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Sensores
            </p>
            <table className="table" style={{ fontSize: 13 }}>
              <thead>
                <tr>
                  <th>Sensor</th>
                  <th>Temperatura</th>
                </tr>
              </thead>
              <tbody>
                {data.temperatureSensors.map((s) => (
                  <tr key={s.name}>
                    <td>{s.name}</td>
                    <td>{s.valueC} °C</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {data.fans.length > 0 && (
          <>
            <p
              style={{
                fontSize: 11,
                color: "#8a9099",
                margin: "14px 0 6px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Coolers
            </p>
            <table className="table" style={{ fontSize: 13 }}>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.fans.map((f) => (
                  <tr key={f.name}>
                    <td>{f.name}</td>
                    <td>
                      <span className="tag">{f.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
