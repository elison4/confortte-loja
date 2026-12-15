import { IsBoolean } from 'class-validator';

export class AlterarStatusProdutoDto {
  @IsBoolean({ message: 'O campo ativo deve ser verdadeiro ou falso.' })
  ativo: boolean;
}