import {
  IsEnum,
  IsNotEmpty,
} from 'class-validator';

export class AlterarStatusPedidoDto {
  @IsNotEmpty()
  @IsEnum([
    'AGUARDANDO_PAGAMENTO',
    'PAGO',
    'EM_PREPARACAO',
    'PRONTO_PARA_RETIRADA',
    'ENVIADO',
    'ENTREGUE',
    'CANCELADO',
  ])
  status:
    | 'AGUARDANDO_PAGAMENTO'
    | 'PAGO'
    | 'EM_PREPARACAO'
    | 'PRONTO_PARA_RETIRADA'
    | 'ENVIADO'
    | 'ENTREGUE'
    | 'CANCELADO';
}