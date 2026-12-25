import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
  Post,
} from '@nestjs/common';
import { AlterarStatusCategoriaDto } from './dto/alterar-status-categoria.dto';
import { AtualizarCategoriaDto } from './dto/atualizar-categoria.dto';
import { CriarCategoriaDto } from './dto/criar-categoria.dto';
import { CategoriasService } from './categorias.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  criar(@Body() dados: CriarCategoriaDto) {
    return this.categoriasService.criar(dados);
  }

  @Get()
  listar() {
    return this.categoriasService.listar();
  }

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.buscarPorId(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remover(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.remover(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AtualizarCategoriaDto,
  ) {
    return this.categoriasService.atualizar(id, dados);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/ativa')
  alterarStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AlterarStatusCategoriaDto,
  ) {
    return this.categoriasService.alterarStatus(id, dados.ativa);
  }
}