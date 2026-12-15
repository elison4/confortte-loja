import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CriarTamanhoDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome do tamanho é obrigatório.' })
  @MaxLength(20, {
    message: 'O nome do tamanho deve ter no máximo 20 caracteres.',
  })
  nome: string;

  @IsOptional()
  @IsInt({ message: 'A ordem deve ser um número inteiro.' })
  @Min(0, { message: 'A ordem não pode ser negativa.' })
  ordem?: number;
}
