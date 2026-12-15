import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CriarVarianteDto {
  @IsInt({ message: 'O ID da cor deve ser um número inteiro.' })
  @IsPositive({ message: 'O ID da cor deve ser maior que zero.' })
  corId: number;

  @IsInt({ message: 'O ID do tamanho deve ser um número inteiro.' })
  @IsPositive({ message: 'O ID do tamanho deve ser maior que zero.' })
  tamanhoId: number;

  @IsString()
  @IsNotEmpty({ message: 'O SKU é obrigatório.' })
  @MaxLength(100, {
    message: 'O SKU deve ter no máximo 100 caracteres.',
  })
  sku: string;

  @IsInt({ message: 'O estoque deve ser um número inteiro.' })
  @Min(0, { message: 'O estoque não pode ser negativo.' })
  estoque: number;
}