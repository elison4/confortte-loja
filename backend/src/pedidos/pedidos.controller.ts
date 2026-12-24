import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { PedidosService } from './pedidos.service';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { AlterarStatusPedidoDto } from './dto/alterar-status-pedido.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { calcularFretePorEstado } from './frete.config';
import { MercadoPagoService } from '../pagamentos/mercadopago.service';

@Controller('pedidos')
export class PedidosController {
  constructor(
    private readonly pedidosService: PedidosService,
    private readonly mercadoPagoService: MercadoPagoService,
  ) {}

  @Get('frete')
  consultarFrete(
    @Query('estado') estado: string,
    @Query('cidade') cidade?: string,
  ) {
    const valorFrete = calcularFretePorEstado(estado, cidade);

    return {
      estado: estado.trim().toUpperCase(),
      valorFrete,
    };
  }

  @Get('status/:numero')
  consultarStatusPublico(@Param('numero') numero: string) {
    return this.pedidosService.consultarStatusPublico(numero);
  }

  @Post('mercadopago/webhook')
  receberWebhook(
    @Headers('x-signature') assinatura: string,
    @Headers('x-request-id') requestId: string,
    @Query('data.id') dataId: string,
  ) {
    return this.mercadoPagoService.processarWebhook(
      assinatura,
      requestId,
      dataId,
    );
  }

  @Post()
  criar(@Body() dados: CriarPedidoDto) {
    return this.pedidosService.criar(dados);
  }

  @Post(':id/checkout')
  criarCheckout(@Param('id', ParseIntPipe) id: number) {
    return this.mercadoPagoService.criarCheckout(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.pedidosService.cancelar(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  listar() {
    return this.pedidosService.listar();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.pedidosService.buscarPorId(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  alterarStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AlterarStatusPedidoDto,
  ) {
    return this.pedidosService.alterarStatus(id, dados.status);
  }
}
