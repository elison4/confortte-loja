
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';

import { ClientesService } from './clientes.service';

import { CriarClienteDto } from './dto/criar-cliente.dto';
import { AtualizarClienteDto } from './dto/atualizar-cliente.dto';

@Controller('clientes')
export class ClientesController {
  constructor(
    private readonly clientesService: ClientesService,
  ) {}

  // =========================
  // CADASTRAR CLIENTE
  // =========================

  @Post()
  criar(@Body() dados: CriarClienteDto) {
    return this.clientesService.criar(dados);
  }

  // =========================
  // LISTAR CLIENTES
  // =========================

  @Get()
  listar() {
    return this.clientesService.listar();
  }

  // =========================
  // BUSCAR CLIENTE POR ID
  // =========================

  @Get(':id')
  buscarPorId(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.clientesService.buscarPorId(id);
  }

  // =========================
  // ATUALIZAR CLIENTE
  // =========================

  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AtualizarClienteDto,
  ) {
    return this.clientesService.atualizar(id, dados);
  }
}
