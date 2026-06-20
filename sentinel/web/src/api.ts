import type { ServiceView, ContainerStat } from "./types";

const base = "/api";

async function errText(r: Response): Promise<string> {
  try {
    const j = await r.json();
    return j.error || r.statusText;
  } catch {
    return r.statusText;
  }
}

export async function listServices(): Promise<ServiceView[]> {
  const r = await fetch(`${base}/services`);
  if (!r.ok) throw new Error(await errText(r));
  return r.json();
}

export async function listContainers(): Promise<ContainerStat[]> {
  const r = await fetch(`${base}/containers`);
  if (!r.ok) throw new Error(await errText(r));
  return r.json();
}

export async function scaleService(name: string, replicas: number): Promise<void> {
  const r = await fetch(`${base}/services/${encodeURIComponent(name)}/scale`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ replicas }),
  });
  if (!r.ok) throw new Error(await errText(r));
}

export async function updateResources(
  name: string,
  cpus: string,
  memory: string,
): Promise<void> {
  const r = await fetch(`${base}/services/${encodeURIComponent(name)}/resources`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cpus, memory }),
  });
  if (!r.ok) throw new Error(await errText(r));
}

export async function restartService(name: string): Promise<void> {
  const r = await fetch(`${base}/services/${encodeURIComponent(name)}/restart`, {
    method: "POST",
  });
  if (!r.ok) throw new Error(await errText(r));
}
