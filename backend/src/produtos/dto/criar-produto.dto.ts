
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CriarProdutoDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome do produto é obrigatório.' })
  @MaxLength(150, {
    message: 'O nome do produto deve ter no máximo 150 caracteres.',
  })
  nome: string;

  @IsString()
  @IsNotEmpty({ message: 'O slug do produto é obrigatório.' })
  @MaxLength(180, {
    message: 'O slug deve ter no máximo 180 caracteres.',
  })
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, {
    message: 'A descrição deve ter no máximo 2000 caracteres.',
  })
  descricao?: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'O preço deve ser um número com no máximo duas casas decimais.' },
  )
  @IsPositive({ message: 'O preço deve ser maior que zero.' })
  preco: number;

  @IsInt({ message: 'A categoria deve possuir um ID válido.' })
  @IsPositive({ message: 'O ID da categoria deve ser maior que zero.' })
  categoriaId: number;

  @IsOptional()
  @IsIn(["FEMININO", "MASCULINO", "UNISSEX"])
  publico?: "FEMININO" | "MASCULINO" | "UNISSEX";

  @IsOptional()
  @IsIn(['UNIDADE', 'KIT'], {
    message: 'O tipo de venda deve ser UNIDADE ou KIT.',
  })
  tipoVenda?: 'UNIDADE' | 'KIT';

  @IsOptional()
  @IsInt({
    message: 'A quantidade mínima deve ser um número inteiro.',
  })
  @IsPositive({
    message: 'A quantidade mínima deve ser maior que zero.',
  })
  quantidadeMinima?: number;

  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'O preço do kit deve ter no máximo duas casas decimais.' },
  )
  @IsPositive({
    message: 'O preço do kit deve ser maior que zero.',
  })
  precoKit?: number;

  @IsOptional()
  @IsBoolean({
    message: 'O campo permiteMistura deve ser verdadeiro ou falso.',
  })
  permiteMistura?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'O campo ativo deve ser verdadeiro ou falso.' })
  ativo?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'O campo destaque deve ser verdadeiro ou falso.' })
  destaque?: boolean;
}
