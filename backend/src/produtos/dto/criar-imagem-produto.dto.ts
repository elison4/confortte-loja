import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
} from 'class-validator';

export class CriarImagemProdutoDto {
  @IsString()
  @IsNotEmpty({ message: 'A URL da imagem é obrigatória.' })
  @IsUrl({}, { message: 'A URL da imagem é inválida.' })
  url: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  corId?: number;

  @IsOptional()
  @IsBoolean({
    message: 'O campo principal deve ser verdadeiro ou falso.',
  })
  principal?: boolean;

  @IsOptional()
  @IsInt({ message: 'A ordem deve ser um número inteiro.' })
  @Min(0, { message: 'A ordem não pode ser negativa.' })
  ordem?: number;
}