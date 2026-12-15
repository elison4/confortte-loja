
import { BadRequestException } from "@nestjs/common";

export const TABELA_FRETE = {
  SUL: 15,
  SUDESTE: 20,
  CENTRO_OESTE: 25,
  NORDESTE: 28,
  NORTE: 32,
};

const REGIAO_POR_UF: Record<string, keyof typeof TABELA_FRETE> = {
  SC: "SUL",
  PR: "SUL",
  RS: "SUL",

  SP: "SUDESTE",
  RJ: "SUDESTE",
  MG: "SUDESTE",
  ES: "SUDESTE",

  GO: "CENTRO_OESTE",
  MT: "CENTRO_OESTE",
  MS: "CENTRO_OESTE",
  DF: "CENTRO_OESTE",

  BA: "NORDESTE",
  SE: "NORDESTE",
  AL: "NORDESTE",
  PE: "NORDESTE",
  PB: "NORDESTE",
  RN: "NORDESTE",
  CE: "NORDESTE",
  PI: "NORDESTE",
  MA: "NORDESTE",

  AC: "NORTE",
  AP: "NORTE",
  AM: "NORTE",
  PA: "NORTE",
  RO: "NORTE",
  RR: "NORTE",
  TO: "NORTE",
};

export function calcularFretePorEstado(estado: string): number {
  const uf = estado?.trim().toUpperCase();
  const regiao = REGIAO_POR_UF[uf];

  if (!regiao) {
    throw new BadRequestException("Estado inválido para cálculo do frete.");
  }

  return TABELA_FRETE[regiao];
}
