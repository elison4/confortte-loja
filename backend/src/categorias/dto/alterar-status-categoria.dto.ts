import { IsBoolean } from 'class-validator';

export class AlterarStatusCategoriaDto {
  @IsBoolean({ message: 'O campo ativa deve ser verdadeiro ou falso.' })
  ativa: boolean;
}