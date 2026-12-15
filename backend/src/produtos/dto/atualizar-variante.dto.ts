import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class AtualizarVarianteDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'O SKU não pode estar vazio.' })
  @MaxLength(100, {
    message: 'O SKU deve ter no máximo 100 caracteres.',
  })
  sku?: string;

  @IsOptional()
  @IsInt({ message: 'O estoque deve ser um número inteiro.' })
  @Min(0, { message: 'O estoque não pode ser negativo.' })
  estoque?: number;

  @IsOptional()
  @IsInt({ message: 'A cor selecionada é inválida.' })
  @Min(1)
  corId?: number;

  @IsOptional()
  @IsInt({ message: 'O tamanho selecionado é inválido.' })
  @Min(1)
  tamanhoId?: number;

  @IsOptional()
  @IsBoolean({ message: 'O campo ativo deve ser verdadeiro ou falso.' })
  ativo?: boolean;
}
