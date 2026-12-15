
import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Query,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { AlterarStatusProdutoDto } from './dto/alterar-status-produto.dto';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { AtualizarVarianteDto } from './dto/atualizar-variante.dto';
import { AtualizarImagemProdutoDto } from './dto/atualizar-imagem-produto.dto';
import { CriarCorDto } from './dto/criar-cor.dto';
import { CriarProdutoDto } from './dto/criar-produto.dto';
import { CriarTamanhoDto } from './dto/criar-tamanho.dto';
import { CriarVarianteDto } from './dto/criar-variante.dto';
import { CriarImagemProdutoDto } from './dto/criar-imagem-produto.dto';

import { ProdutosService } from './produtos.service';
import { UploadsService } from '../uploads/uploads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('produtos')
export class ProdutosController {
  constructor(
    private readonly produtosService: ProdutosService,
    private readonly uploadsService: UploadsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  criar(@Body() dados: CriarProdutoDto) {
    return this.produtosService.criar(dados);
  }

  @Get()
  listar() {
    return this.produtosService.listar();
  }

  // =========================
  // CORES
  // =========================

  @UseGuards(JwtAuthGuard)
  @Post('cores')
  criarCor(@Body() dados: CriarCorDto) {
    return this.produtosService.criarCor(dados);
  }

  @Get('cores')
  listarCores() {
    return this.produtosService.listarCores();
  }

  // =========================
  // TAMANHOS
  // =========================

  @UseGuards(JwtAuthGuard)
  @Post('tamanhos')
  criarTamanho(@Body() dados: CriarTamanhoDto) {
    return this.produtosService.criarTamanho(dados);
  }

  @Get('tamanhos')
  listarTamanhos() {
    return this.produtosService.listarTamanhos();
  }

  // =========================
  // VARIANTES
  // =========================

  @UseGuards(JwtAuthGuard)
  @Post(':id/variantes')
  criarVariante(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: CriarVarianteDto,
  ) {
    return this.produtosService.criarVariante(id, dados);
  }

  @Get(':id/variantes')
  listarVariantes(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.listarVariantes(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/variantes/:varianteId')
  atualizarVariante(
    @Param('id', ParseIntPipe) id: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
    @Body() dados: AtualizarVarianteDto,
  ) {
    return this.produtosService.atualizarVariante(
      id,
      varianteId,
      dados,
    );
  }

  // =========================
  // IMAGENS
  // =========================

  // Enviar arquivo e cadastrar imagem no produto
  @UseGuards(JwtAuthGuard)
  @UseGuards(JwtAuthGuard)
  @Delete(':id/variantes/:varianteId')
  removerVariante(
    @Param('id', ParseIntPipe) id: number,
    @Param('varianteId', ParseIntPipe) varianteId: number,
  ) {
    return this.produtosService.removerVariante(id, varianteId);
  }

  @Post(':id/imagens/upload')
  @UseInterceptors(
    FileInterceptor('arquivo', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  async enviarImagemProduto(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() arquivo: any,
    @Query('corId') corId?: string,
  ) {
    if (!arquivo) {
      throw new BadRequestException('Selecione uma imagem.');
    }

    const imagemSalva =
      this.uploadsService.salvarImagem(arquivo);

    return this.produtosService.adicionarImagem(id, {
      url: imagemSalva.caminho,
      corId: corId ? Number(corId) : undefined,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/imagens')
  adicionarImagem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: CriarImagemProdutoDto,
  ) {
    return this.produtosService.adicionarImagem(id, dados);
  }

  @Get(':id/imagens')
  listarImagens(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.listarImagens(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/imagens/:imagemId')
  atualizarImagem(
    @Param('id', ParseIntPipe) id: number,
    @Param('imagemId', ParseIntPipe) imagemId: number,
    @Body() dados: AtualizarImagemProdutoDto,
  ) {
    return this.produtosService.atualizarImagem(
      id,
      imagemId,
      dados,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/imagens/:imagemId')
  removerImagem(
    @Param('id', ParseIntPipe) id: number,
    @Param('imagemId', ParseIntPipe) imagemId: number,
  ) {
    return this.produtosService.removerImagem(id, imagemId);
  }

  // =========================
  // PRODUTO INDIVIDUAL
  // =========================

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.buscarPorId(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AtualizarProdutoDto,
  ) {
    return this.produtosService.atualizar(id, dados);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remover(@Param('id', ParseIntPipe) id: number) {
    return this.produtosService.remover(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/ativo')
  alterarStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dados: AlterarStatusProdutoDto,
  ) {
    return this.produtosService.alterarStatus(id, dados.ativo);
  }
}
