"use client";

import {
  configureApiClient,
  oltsControllerDeprovision,
  oltsControllerProvision,
  oltsControllerReboot,
} from "@syntor-isp/api-client";
import type { NotificationMessage } from "@syntor-isp/common";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// Aponta a instância axios compartilhada da lib para a API. O mutator já injeta
// Authorization quando um getToken for configurado (fluxo autenticado futuro).
configureApiClient({ baseURL: API_URL });

// Mapeia o tipo de tarefa para a função tipada gerada pelo Orval. As três
// aceitam o mesmo payload ({ olt_id, ont_id }) e devolvem { task_id }.
const TASK_FN: Record<TaskType, (dto: { olt_id: number; ont_id: number }) => Promise<{ task_id: string }>> = {
  provision: oltsControllerProvision,
  deprovision: oltsControllerDeprovision,
  reboot: oltsControllerReboot,
};

// crypto.randomUUID() só existe em secure context (HTTPS ou localhost). Em HTTP
// num domínio custom (ex. http://web.sintor-isp.local) ele é undefined; cai no
// fallback com getRandomValues, que funciona em contexto inseguro.
function uuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; // versão 4
  b[8] = (b[8] & 0x3f) | 0x80; // variante
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0"));
  return `${h[0]}${h[1]}${h[2]}${h[3]}-${h[4]}${h[5]}-${h[6]}${h[7]}-${h[8]}${h[9]}-${h[10]}${h[11]}${h[12]}${h[13]}${h[14]}${h[15]}`;
}

// id numérico aleatório de OLT para o disparo de demonstração (a OLT é
// identificada por um int no inventário).
function randomId(): number {
  return Math.floor(Math.random() * 1000) + 1;
}

type TaskType = "provision" | "deprovision" | "reboot";
type Status = "queued" | "in_progress" | "success" | "error";

type Task = {
  task_id: string;
  task_type: TaskType;
  status: Status;
  steps: number;
  lastMsg: string;
};

// Total de notificações esperadas por tipo (mock): provision = 6 in_progress + 1
// success; deprovision/reboot = 1 in_progress + 1 success. Usado só pela barra.
const TOTAL_STEPS: Record<TaskType, number> = {
  provision: 7,
  deprovision: 2,
  reboot: 2,
};

const COLUMNS: { type: TaskType; title: string; action: string }[] = [
  { type: "provision", title: "Provision", action: "Provisionar" },
  { type: "deprovision", title: "Deprovision", action: "Desprovisionar" },
  { type: "reboot", title: "Reboot", action: "Reiniciar" },
];

const STATUS_LABEL: Record<Status, string> = {
  queued: "na fila",
  in_progress: "em progresso",
  success: "ok",
  error: "erro",
};

export default function Home() {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [quantity, setQuantity] = useState(5);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Conecta o socket UMA vez, no mount — antes de qualquer POST, para não perder
  // as primeiras notificações (o emit do servidor é fire-and-forget, sem replay).
  useEffect(() => {
    const socket = io(`${API_URL}/notifications`, { transports: ["websocket"] });
    socketRef.current = socket;
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    return () => {
      socket.disconnect();
    };
  }, []);

  async function fire(type: TaskType) {
    const socket = socketRef.current;
    if (!socket) return;

    // dispara `quantity` tarefas do tipo em paralelo via client tipado da lib;
    // cada chamada devolve { task_id }.
    const responses = await Promise.all(
      Array.from({ length: quantity }, () => TASK_FN[type]({ id: randomId(), ont_id: uuid() })),
    );

    const ids = responses.map((r) => r.task_id);
    setTasks((prev) => [
      ...ids.map((task_id) => ({
        task_id,
        task_type: type,
        status: "queued" as Status,
        steps: 0,
        lastMsg: "Na fila…",
      })),
      ...prev,
    ]);

    // escuta o progresso de cada task no evento cujo nome é o task_id
    ids.forEach((task_id) => {
      const onProgress = (n: NotificationMessage) => {
        setTasks((prev) =>
          prev.map((t) =>
            t.task_id === task_id
              ? {
                  ...t,
                  status: n.type === "success" ? "success" : n.type === "error" ? "error" : "in_progress",
                  steps: t.steps + 1,
                  lastMsg: n.msg,
                }
              : t,
          ),
        );
        if (n.type === "success" || n.type === "error") {
          socket.off(task_id, onProgress);
        }
      };
      socket.on(task_id, onProgress);
    });
  }

  return (
    <main className="container">
      <div className="page-head">
        <div>
          <h1>Tarefas de OLT</h1>
          <p className="muted">Dispara N tarefas de cada tipo e acompanha o progresso em tempo real (WebSocket).</p>
        </div>
        <div className="page-actions">
          <Link className="btn-ghost" href="/olts">
            Gerenciar OLTs
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <div className="status">
          <span className={`dot ${connected ? "on" : ""}`} />
          {connected ? "conectado" : "conectando…"}
        </div>
        <label className="qty">
          Quantidade
          <input
            type="number"
            min={1}
            max={50}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
          />
        </label>
      </div>

      <div className="columns">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.task_type === col.type);
          const done = colTasks.filter((t) => t.status === "success" || t.status === "error").length;
          return (
            <section key={col.type} className="column">
              <div className="col-head">
                <h2>{col.title}</h2>
                <button onClick={() => fire(col.type)} disabled={!connected}>
                  {col.action} {quantity}
                </button>
              </div>
              {colTasks.length > 0 && (
                <p className="counter">
                  {done}/{colTasks.length} concluídas
                </p>
              )}
              <div className="cards">
                {colTasks.map((t) => (
                  <div key={t.task_id} className={`card ${t.status}`}>
                    <div className="card-head">
                      <span className="card-id">{t.task_id.slice(0, 8)}</span>
                      <span className={`badge ${t.status}`}>{STATUS_LABEL[t.status]}</span>
                    </div>
                    <div className="bar">
                      <span style={{ width: `${Math.min(t.steps / TOTAL_STEPS[t.task_type], 1) * 100}%` }} />
                    </div>
                    <div className="card-msg">{t.lastMsg}</div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
