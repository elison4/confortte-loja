import {
  IsHexColor,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CriarCorDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome da cor é obrigatório.' })
  @MaxLength(50, {
    message: 'O nome da cor deve ter no máximo 50 caracteres.',
  })
  nome: string;

  @IsOptional()
  @IsHexColor({
    message: 'O código da cor deve ser hexadecimal. Exemplo: #000000.',
  })
  codigoHex?: string;
}
