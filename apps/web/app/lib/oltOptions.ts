import type { CreateOltDtoBrand, CreateOltDtoModel } from "@syntor-isp/api-client";

/**
 * Opções suportadas hoje. `value` é o valor do enum trafegado na API;
 * `label` é o texto amigável exibido na UI.
 */
export const BRAND_OPTIONS: { value: CreateOltDtoBrand; label: string }[] = [
  { value: "intelbras", label: "Intelbras" },
  { value: "fiberhome", label: "FiberHome" },
];

export const MODEL_OPTIONS: { value: CreateOltDtoModel; label: string }[] = [
  { value: "intelbras_8820i", label: "Intelbras 8820i" },
  { value: "intelbras_g8", label: "Intelbras G8" },
  { value: "intelbras_g16", label: "Intelbras G16" },
];

export const BRAND_LABELS: Record<CreateOltDtoBrand, string> = Object.fromEntries(
  BRAND_OPTIONS.map((o) => [o.value, o.label]),
) as Record<CreateOltDtoBrand, string>;

export const MODEL_LABELS: Record<CreateOltDtoModel, string> = Object.fromEntries(
  MODEL_OPTIONS.map((o) => [o.value, o.label]),
) as Record<CreateOltDtoModel, string>;
