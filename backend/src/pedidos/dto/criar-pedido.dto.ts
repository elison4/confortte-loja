import {
  IsArray,
  IsDefined,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
  ArrayMinSize,
} from "class-validator";
import { Type } from "class-transformer";

class DadosClienteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome: string;

  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  telefone: string;

  @IsOptional()
  @IsString()
  @MaxLength(14)
  cpf?: string;
}

class EnderecoEntregaDto {
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/)
  cep: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  logradouro: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numero: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  complemento?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  bairro: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  cidade: string;

  @IsString()
  @Matches(/^[A-Za-z]{2}$/)
  estado: string;
}

class ItemPedidoDto {
  @IsInt()
  @Min(1)
  varianteId: number;

  @IsInt()
  @Min(1)
  @Max(99)
  quantidade: number;
}

export class CriarPedidoDto {
  @IsDefined()
  @ValidateNested()
  @Type(() => DadosClienteDto)
  cliente: DadosClienteDto;

  @IsEnum(["ENVIO", "RETIRADA"])
  tipoEntrega: "ENVIO" | "RETIRADA";

  @ValidateIf((dados) => dados.tipoEntrega === "ENVIO")
  @IsDefined()
  @ValidateNested()
  @Type(() => EnderecoEntregaDto)
  endereco?: EnderecoEntregaDto;

  @IsEnum(["PIX", "CARTAO_CREDITO"])
  formaPagamento: "PIX" | "CARTAO_CREDITO";

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}
