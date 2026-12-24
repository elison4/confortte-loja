import { BadRequestException } from "@nestjs/common";

export const TABELA_FRETE: Record<string, number> = {
  SC: 39.90,
  PR: 49.90,
  RS: 49.90,
  SP: 59.90,
  RJ: 69.90,
  MS: 69.90,
  MG: 74.90,
  GO: 74.90,
  DF: 74.90,
  ES: 79.90,
  MT: 79.90,
  BA: 89.90,
  TO: 89.90,
  SE: 89.90,
  AL: 99.90,
  PE: 99.90,
  PB: 99.90,
  RN: 99.90,
  CE: 109.90,
  PI: 109.90,
  MA: 109.90,
  PA: 119.90,
  RO: 119.90,
  AC: 119.90,
  AM: 139.90,
  RR: 139.90,
  AP: 139.90,
};

function normalizarCidade(cidade: string): string {
  return (cidade || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function calcularFretePorEstado(
  estado: string,
  cidade?: string,
): number {
  const uf = estado?.trim().toUpperCase();

  if (!Object.prototype.hasOwnProperty.call(TABELA_FRETE, uf)) {
    throw new BadRequestException("Estado inválido para cálculo do frete.");
  }

  if (uf === "SC" && normalizarCidade(cidade || "") === "criciuma") {
    return 26.90;
  }

  return TABELA_FRETE[uf];
}
