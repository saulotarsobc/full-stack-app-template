import type { OltDriver } from "./driver";
import type { OltConnection } from "./types";

// Fábrica de driver: recebe a conexão resolvida e devolve uma instância pronta.
export type DriverFactory = (connection: OltConnection) => OltDriver;

function key(brand: string, model: string): string {
  return `${brand.trim().toLowerCase()}:${model.trim().toLowerCase()}`;
}

/**
 * Registro de drivers por `${brand}:${model}`. O worker resolve o driver a partir
 * do perfil de device vindo do envelope — adicionar uma marca/modelo é registrar
 * uma fábrica, sem tocar na orquestração.
 */
export class DriverRegistry {
  private readonly factories = new Map<string, DriverFactory>();

  register(brand: string, model: string, factory: DriverFactory): this {
    this.factories.set(key(brand, model), factory);
    return this;
  }

  has(brand: string, model: string): boolean {
    return this.factories.has(key(brand, model));
  }

  resolve(brand: string, model: string): DriverFactory {
    const factory = this.factories.get(key(brand, model));
    if (!factory) {
      throw new Error(`Nenhum driver registrado para ${key(brand, model)}`);
    }
    return factory;
  }
}
