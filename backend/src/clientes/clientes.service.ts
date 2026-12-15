
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CriarClienteDto } from './dto/criar-cliente.dto';
import { AtualizarClienteDto } from './dto/atualizar-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // =========================
  // CADASTRAR CLIENTE
  // =========================

  async criar(dados: CriarClienteDto) {
    return this.prisma.cliente.create({
      data: {
        nome: dados.nome,
        email: dados.email,
        telefone: dados.telefone,
        cpf: dados.cpf,
      },
    });
  }

  // =========================
  // LISTAR CLIENTES
  // =========================

  async listar() {
    return this.prisma.cliente.findMany({
      orderBy: {
        criadoEm: 'desc',
      },
    });
  }

  // =========================
  // BUSCAR CLIENTE POR ID
  // =========================

  async buscarPorId(id: number) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id },
      include: {
        enderecos: true,
      },
    });

    if (!cliente) {
      throw new NotFoundException(
        'Cliente não encontrado.',
      );
    }

    return cliente;
  }

  // =========================
  // ATUALIZAR CLIENTE
  // =========================

  async atualizar(
    id: number,
    dados: AtualizarClienteDto,
  ) {
    await this.buscarPorId(id);

    return this.prisma.cliente.update({
      where: { id },
      data: dados,
    });
  }
}
