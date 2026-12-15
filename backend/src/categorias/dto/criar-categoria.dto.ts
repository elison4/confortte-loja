import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CriarCategoriaDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome da categoria é obrigatório.' })
  @MaxLength(100, {
    message: 'O nome da categoria deve ter no máximo 100 caracteres.',
  })
  nome: string;

  @IsString()
  @IsNotEmpty({ message: 'O slug da categoria é obrigatório.' })
  @MaxLength(120, {
    message: 'O slug deve ter no máximo 120 caracteres.',
  })
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: 'A descrição deve ter no máximo 500 caracteres.',
  })
  descricao?: string;

  @IsOptional()
  @IsBoolean({ message: 'O campo ativa deve ser verdadeiro ou falso.' })
  ativa?: boolean;
}