
import {
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class ConfirmarPagamentoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  transactionId: string;
}
