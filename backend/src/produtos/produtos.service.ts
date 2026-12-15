
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { AtualizarVarianteDto } from './dto/atualizar-variante.dto';
import { CriarCorDto } from './dto/criar-cor.dto';
import { CriarProdutoDto } from './dto/criar-produto.dto';
import { CriarTamanhoDto } from './dto/criar-tamanho.dto';
import { CriarVarianteDto } from './dto/criar-variante.dto';
import { CriarImagemProdutoDto } from './dto/criar-imagem-produto.dto';
import { AtualizarImagemProdutoDto } from './dto/atualizar-imagem-produto.dto';

@Injectable()
export class ProdutosService {
  constructor(private readonly prisma: PrismaService) {}

  private validarConfiguracaoVenda(
    tipoVenda: 'UNIDADE' | 'KIT',
    quantidadeMinima?: number | null,
    precoKit?: number | null,
  ) {
    if (tipoVenda === 'KIT') {
      if (
        quantidadeMinima === undefined ||
        quantidadeMinima === null ||
        !Number.isInteger(quantidadeMinima) ||
        quantidadeMinima <= 0
      ) {
        throw new BadRequestException(
          'Produtos vendidos em kit precisam de uma quantidade mínima válida.',
        );
      }

      if (
        precoKit === undefined ||
        precoKit === null ||
        !Number.isFinite(precoKit) ||
        precoKit <= 0
      ) {
        throw new BadRequestException(
          'Produtos vendidos em kit precisam de um preço de kit válido.',
        );
      }
    }
  }

  async criar(dados: CriarProdutoDto) {
    const tipoVenda = dados.tipoVenda ?? 'UNIDADE';

    this.validarConfiguracaoVenda(
      tipoVenda,
      dados.quantidadeMinima,
      dados.precoKit,
    );

    const produtoExistente = await this.prisma.produto.findUnique({
      where: {
        slug: dados.slug,
      },
    });

    if (produtoExistente) {
      throw new ConflictException(
        'Já existe um produto cadastrado com esse slug.',
      );
    }

    const categoria = await this.prisma.categoria.findUnique({
      where: {
        id: dados.categoriaId,
      },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    if (!categoria.ativa) {
      throw new ConflictException(
        'Não é possível cadastrar um produto em uma categoria desativada.',
      );
    }

    return this.prisma.produto.create({
      data: {
        nome: dados.nome,
        slug: dados.slug,
        descricao: dados.descricao,
        preco: dados.preco,
        categoriaId: dados.categoriaId,
        publico: dados.publico ?? "UNISSEX",
        ativo: dados.ativo ?? true,
        destaque: dados.destaque ?? false,
        tipoVenda,
        quantidadeMinima:
          tipoVenda === 'KIT' ? dados.quantidadeMinima : null,
        precoKit: tipoVenda === 'KIT' ? dados.precoKit : null,
        permiteMistura: dados.permiteMistura ?? true,
      },
      include: {
        categoria: true,
      },
    });
  }

  async listar() {
    return this.prisma.produto.findMany({
      include: {
        categoria: true,
        imagens: { include: { cor: true } },
        variantes: {
          include: {
            cor: true,
            tamanho: true,
          },
        },
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async buscarPorId(id: number) {
    const produto = await this.prisma.produto.findUnique({
      where: {
        id,
      },
      include: {
        categoria: true,
        imagens: { include: { cor: true } },
        variantes: {
          include: {
            cor: true,
            tamanho: true,
          },
        },
        promocoes: true,
      },
    });

    if (!produto) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return produto;
  }

  async atualizar(id: number, dados: AtualizarProdutoDto) {
    const produtoAtual = await this.buscarPorId(id);

    if (dados.slug) {
      const produtoComMesmoSlug = await this.prisma.produto.findFirst({
        where: {
          slug: dados.slug,
          NOT: {
            id,
          },
        },
      });

      if (produtoComMesmoSlug) {
        throw new ConflictException(
          'Já existe outro produto cadastrado com esse slug.',
        );
      }
    }

    if (dados.categoriaId !== undefined) {
      const categoria = await this.prisma.categoria.findUnique({
        where: {
          id: dados.categoriaId,
        },
      });

      if (!categoria) {
        throw new NotFoundException('Categoria não encontrada.');
      }

      if (!categoria.ativa) {
        throw new ConflictException(
          'Não é possível vincular o produto a uma categoria desativada.',
        );
      }
    }

    const tipoVenda = dados.tipoVenda ?? produtoAtual.tipoVenda;

    const quantidadeMinima =
      dados.quantidadeMinima ?? produtoAtual.quantidadeMinima;

    const precoKit = dados.precoKit ?? produtoAtual.precoKit;

    this.validarConfiguracaoVenda(
      tipoVenda,
      quantidadeMinima,
      precoKit === null ? null : Number(precoKit),
    );

    return this.prisma.produto.update({
      where: {
        id,
      },
      data: {
        ...dados,
        tipoVenda,
        quantidadeMinima:
          tipoVenda === 'KIT' ? quantidadeMinima : null,
        precoKit: tipoVenda === 'KIT' ? precoKit : null,
      },
      include: {
        categoria: true,
        imagens: { include: { cor: true } },
        variantes: {
          include: {
            cor: true,
            tamanho: true,
          },
        },
      },
    });
  }

  async remover(id: number) {
    await this.buscarPorId(id);
    return this.prisma.produto.delete({
      where: { id },
    });
  }

  async alterarStatus(id: number, ativo: boolean) {
    await this.buscarPorId(id);

    return this.prisma.produto.update({
      where: {
        id,
      },
      data: {
        ativo,
      },
      include: {
        categoria: true,
      },
    });
  }

  async criarCor(dados: CriarCorDto) {
    const corExistente = await this.prisma.cor.findUnique({
      where: {
        nome: dados.nome,
      },
    });

    if (corExistente) {
      throw new ConflictException('Essa cor já está cadastrada.');
    }

    return this.prisma.cor.create({
      data: {
        nome: dados.nome,
        codigoHex: dados.codigoHex,
      },
    });
  }

  async listarCores() {
    return this.prisma.cor.findMany({
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async criarTamanho(dados: CriarTamanhoDto) {
    const tamanhoExistente = await this.prisma.tamanho.findUnique({
      where: {
        nome: dados.nome,
      },
    });

    if (tamanhoExistente) {
      throw new ConflictException('Esse tamanho já está cadastrado.');
    }

    return this.prisma.tamanho.create({
      data: {
        nome: dados.nome,
        ordem: dados.ordem ?? 0,
      },
    });
  }

  async listarTamanhos() {
    return this.prisma.tamanho.findMany({
      orderBy: [
        {
          ordem: 'asc',
        },
        {
          nome: 'asc',
        },
      ],
    });
  }

  async criarVariante(produtoId: number, dados: CriarVarianteDto) {
    await this.buscarPorId(produtoId);

    const cor = await this.prisma.cor.findUnique({
      where: {
        id: dados.corId,
      },
    });

    if (!cor) {
      throw new NotFoundException('Cor não encontrada.');
    }

    const tamanho = await this.prisma.tamanho.findUnique({
      where: {
        id: dados.tamanhoId,
      },
    });

    if (!tamanho) {
      throw new NotFoundException('Tamanho não encontrado.');
    }

    const skuExistente = await this.prisma.produtoVariante.findUnique({
      where: {
        sku: dados.sku,
      },
    });

    if (skuExistente) {
      throw new ConflictException(
        'Já existe uma variante cadastrada com esse SKU.',
      );
    }

    const combinacaoExistente =
      await this.prisma.produtoVariante.findFirst({
        where: {
          produtoId,
          corId: dados.corId,
          tamanhoId: dados.tamanhoId,
        },
      });

    if (combinacaoExistente) {
      throw new ConflictException(
        'Essa combinação de produto, cor e tamanho já está cadastrada.',
      );
    }

    return this.prisma.produtoVariante.create({
      data: {
        produtoId,
        corId: dados.corId,
        tamanhoId: dados.tamanhoId,
        sku: dados.sku,
        estoque: dados.estoque,
      },
      include: {
        produto: true,
        cor: true,
        tamanho: true,
      },
    });
  }

  async listarVariantes(produtoId: number) {
    await this.buscarPorId(produtoId);

    return this.prisma.produtoVariante.findMany({
      where: {
        produtoId,
      },
      include: {
        cor: true,
        tamanho: true,
      },
      orderBy: [
        {
          cor: {
            nome: 'asc',
          },
        },
        {
          tamanho: {
            ordem: 'asc',
          },
        },
      ],
    });
  }

  async atualizarVariante(
    produtoId: number,
    varianteId: number,
    dados: AtualizarVarianteDto,
  ) {
    await this.buscarPorId(produtoId);

    const variante = await this.prisma.produtoVariante.findFirst({
      where: { id: varianteId, produtoId },
    });

    if (!variante) {
      throw new NotFoundException(
        'Variante não encontrada para este produto.',
      );
    }

    if (dados.sku && dados.sku !== variante.sku) {
      const varianteComMesmoSku =
        await this.prisma.produtoVariante.findUnique({
          where: { sku: dados.sku },
        });

      if (varianteComMesmoSku) {
        throw new ConflictException(
          'Já existe outra variante cadastrada com esse SKU.',
        );
      }
    }

    const novaCorId = dados.corId ?? variante.corId;
    const novoTamanhoId = dados.tamanhoId ?? variante.tamanhoId;

    if (
      dados.corId !== undefined ||
      dados.tamanhoId !== undefined
    ) {
      const combinacaoExistente =
        await this.prisma.produtoVariante.findFirst({
          where: {
            produtoId,
            corId: novaCorId,
            tamanhoId: novoTamanhoId,
            NOT: { id: varianteId },
          },
        });

      if (combinacaoExistente) {
        throw new ConflictException(
          'Essa combinação de produto, cor e tamanho já está cadastrada.',
        );
      }
    }

    if (dados.corId !== undefined) {
      const cor = await this.prisma.cor.findUnique({
        where: { id: dados.corId },
      });

      if (!cor) {
        throw new NotFoundException('Cor não encontrada.');
      }
    }

    if (dados.tamanhoId !== undefined) {
      const tamanho = await this.prisma.tamanho.findUnique({
        where: { id: dados.tamanhoId },
      });

      if (!tamanho) {
        throw new NotFoundException('Tamanho não encontrado.');
      }
    }

    return this.prisma.produtoVariante.update({
      where: { id: varianteId },
      data: dados,
      include: {
        cor: true,
        tamanho: true,
      },
    });
  }

  async removerVariante(produtoId: number, varianteId: number) {
    await this.buscarPorId(produtoId);

    const variante = await this.prisma.produtoVariante.findFirst({
      where: { id: varianteId, produtoId },
    });

    if (!variante) {
      throw new NotFoundException(
        'Variante não encontrada para este produto.',
      );
    }

    return this.prisma.produtoVariante.update({
      where: { id: varianteId },
      data: { ativo: false },
      include: {
        cor: true,
        tamanho: true,
      },
    });
  }

  // =========================
  // IMAGENS DOS PRODUTOS
  // =========================


  async adicionarImagem(
    produtoId: number,
    dados: CriarImagemProdutoDto,
  ) {
    await this.buscarPorId(produtoId);

    const corId = dados.corId ?? null;

    if (corId !== null) {
      if (!Number.isInteger(corId) || corId <= 0) {
        throw new BadRequestException('Cor inválida.');
      }

      const cor = await this.prisma.cor.findUnique({
        where: { id: corId },
      });

      if (!cor) {
        throw new NotFoundException('Cor não encontrada.');
      }
    }

    const where = { produtoId, corId };

    const quantidadeImagens = await this.prisma.produtoImagem.count({
      where,
    });

    const principal =
      dados.principal === true || quantidadeImagens === 0;

    return this.prisma.$transaction(async (tx) => {
      if (principal) {
        await tx.produtoImagem.updateMany({
          where,
          data: { principal: false },
        });
      }

      return tx.produtoImagem.create({
        data: {
          produtoId,
          corId,
          url: dados.url,
          principal,
          ordem: dados.ordem ?? quantidadeImagens,
        },
        include: { cor: true },
      });
    });
  }

  async listarImagens(produtoId: number) {
    await this.buscarPorId(produtoId);

    return this.prisma.produtoImagem.findMany({
      where: { produtoId },
      include: { cor: true },
      orderBy: [
        { principal: 'desc' },
        { ordem: 'asc' },
      ],
    });
  }

  async atualizarImagem(
    produtoId: number,
    imagemId: number,
    dados: AtualizarImagemProdutoDto,
  ) {
    await this.buscarPorId(produtoId);

    const imagem = await this.prisma.produtoImagem.findFirst({
      where: { id: imagemId, produtoId },
    });

    if (!imagem) {
      throw new NotFoundException(
        'Imagem não encontrada para este produto.',
      );
    }

    const corId = dados.corId !== undefined
      ? dados.corId
      : imagem.corId;

    if (corId !== null && corId !== undefined) {
      const cor = await this.prisma.cor.findUnique({
        where: { id: corId },
      });

      if (!cor) {
        throw new NotFoundException('Cor não encontrada.');
      }
    }

    const principal = dados.principal === true;

    return this.prisma.$transaction(async (tx) => {
      if (principal) {
        await tx.produtoImagem.updateMany({
          where: {
            produtoId,
            corId,
            id: { not: imagemId },
          },
          data: { principal: false },
        });
      }

      return tx.produtoImagem.update({
        where: { id: imagemId },
        data: {
          ...dados,
          corId,
          ...(principal ? { principal: true } : {}),
        },
        include: { cor: true },
      });
    });
  }

  async removerImagem(produtoId: number, imagemId: number) {
    await this.buscarPorId(produtoId);

    const imagem = await this.prisma.produtoImagem.findFirst({
      where: { id: imagemId, produtoId },
    });

    if (!imagem) {
      throw new NotFoundException(
        'Imagem não encontrada para este produto.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.produtoImagem.delete({
        where: { id: imagemId },
      });

      if (imagem.principal) {
        const proximaImagem = await tx.produtoImagem.findFirst({
          where: {
            produtoId,
            corId: imagem.corId,
          },
          orderBy: { ordem: 'asc' },
        });

        if (proximaImagem) {
          await tx.produtoImagem.update({
            where: { id: proximaImagem.id },
            data: { principal: true },
          });
        }
      }

      return {
        mensagem: 'Imagem removida com sucesso.',
      };
    });
  }

}
