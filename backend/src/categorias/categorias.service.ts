import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarCategoriaDto } from './dto/atualizar-categoria.dto';
import { CriarCategoriaDto } from './dto/criar-categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(private readonly prisma: PrismaService) {}

  async criar(dados: CriarCategoriaDto) {
    const categoriaExistente = await this.prisma.categoria.findUnique({
      where: {
        slug: dados.slug,
      },
    });

    if (categoriaExistente) {
      throw new ConflictException(
        'Já existe uma categoria cadastrada com esse slug.',
      );
    }

    return this.prisma.categoria.create({
      data: {
        nome: dados.nome,
        slug: dados.slug,
        descricao: dados.descricao,
        ativa: dados.ativa ?? true,
      },
    });
  }

  async listar() {
    return this.prisma.categoria.findMany({
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async buscarPorId(id: number) {
    const categoria = await this.prisma.categoria.findUnique({
      where: {
        id,
      },
    });

    if (!categoria) {
      throw new NotFoundException('Categoria não encontrada.');
    }

    return categoria;
  }

  async atualizar(id: number, dados: AtualizarCategoriaDto) {
    await this.buscarPorId(id);

    if (dados.slug) {
      const categoriaComMesmoSlug =
        await this.prisma.categoria.findFirst({
          where: {
            slug: dados.slug,
            NOT: {
              id,
            },
          },
        });

      if (categoriaComMesmoSlug) {
        throw new ConflictException(
          'Já existe outra categoria cadastrada com esse slug.',
        );
      }
    }

    return this.prisma.categoria.update({
      where: {
        id,
      },
      data: dados,
    });
  }

  async alterarStatus(id: number, ativa: boolean) {
    await this.buscarPorId(id);

    return this.prisma.categoria.update({
      where: {
        id,
      },
      data: {
        ativa,
      },
    });
  }
  async remover(id: number) {
    await this.buscarPorId(id);
    const total = await this.prisma.produto.count({where:{categoriaId:id}});
    if(total>0) throw new ConflictException('Esta categoria possui produtos vinculados e não pode ser excluída. Desative-a se não quiser mais utilizá-la.');
    return this.prisma.categoria.delete({where:{id}});
  }
}
