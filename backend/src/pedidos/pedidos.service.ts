
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CriarPedidoDto } from './dto/criar-pedido.dto';
import { randomUUID } from 'crypto';
import { calcularFretePorEstado } from './frete.config';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  async criar(dados: CriarPedidoDto) {
    if (!dados.itens || dados.itens.length === 0) {
      throw new BadRequestException(
        'O pedido precisa ter pelo menos um produto.',
      );
    }

    if (dados.tipoEntrega === 'ENVIO' && !dados.endereco) {
      throw new BadRequestException(
        'Informe o endereço de entrega.',
      );
    }

    if (dados.tipoEntrega === 'RETIRADA' && dados.endereco) {
      throw new BadRequestException(
        'Não é necessário informar endereço para retirada.',
      );
    }

    const resultado = await this.prisma.$transaction(
      async (tx) => {
        const variantesIds = dados.itens.map(
          (item) => item.varianteId,
        );

        if (new Set(variantesIds).size !== variantesIds.length) {
          throw new BadRequestException(
            'Não repita variantes no pedido. Agrupe as quantidades.',
          );
        }

        const variantes = await tx.produtoVariante.findMany({
          where: {
            id: {
              in: variantesIds,
            },
          },
          include: {
            produto: true,
            cor: true,
            tamanho: true,
          },
        });

        if (variantes.length !== variantesIds.length) {
          throw new NotFoundException(
            'Uma ou mais variantes não foram encontradas.',
          );
        }

        const variantesPorId = new Map(
          variantes.map((variante) => [
            variante.id,
            variante,
          ]),
        );

        const grupos = new Map<number, typeof dados.itens>();

        for (const item of dados.itens) {
          const variante = variantesPorId.get(item.varianteId);

          if (!variante || !variante.ativo) {
            throw new NotFoundException(
              `Variante ${item.varianteId} não encontrada ou inativa.`,
            );
          }

          if (!variante.produto.ativo) {
            throw new BadRequestException(
              `O produto ${variante.produto.nome} está indisponível.`,
            );
          }

          if (variante.estoque < item.quantidade) {
            throw new BadRequestException(
              `Estoque insuficiente para ${variante.produto.nome}. Disponível: ${variante.estoque}.`,
            );
          }

          const produtoId = variante.produtoId;

          if (!grupos.has(produtoId)) {
            grupos.set(produtoId, []);
          }

          grupos.get(produtoId)!.push(item);
        }

        const itensPedido: {
          varianteId: number;
          quantidade: number;
          precoUnitario: number;
          subtotal: number;
          nomeProduto: string;
          tamanho: string;
          cor: string;
          sku: string;
        }[] = [];

        let subtotalCentavos = 0;

        for (const [produtoId, itens] of grupos) {
          const primeiroItem = itens[0];
          const varianteInicial = variantesPorId.get(
            primeiroItem.varianteId,
          )!;

          const produto = varianteInicial.produto;

          const quantidadeTotal = itens.reduce(
            (total, item) => total + item.quantidade,
            0,
          );

          const precoUnitarioCentavos = Math.round(
            Number(produto.preco) * 100,
          );

          let valoresPorVariante: number[] = [];

          if (produto.tipoVenda === 'KIT') {
            const quantidadeMinima =
              produto.quantidadeMinima ?? 10;

            if (quantidadeTotal < quantidadeMinima) {
              throw new BadRequestException(
                `${produto.nome}: a quantidade mínima para este kit é de ${quantidadeMinima} peças.`,
              );
            }

            if (
              !produto.permiteMistura &&
              itens.length > 1
            ) {
              throw new BadRequestException(
                `${produto.nome}: este kit não permite misturar cores ou tamanhos.`,
              );
            }

            const precoKitCentavos = Math.round(
              Number(produto.precoKit ?? produto.preco) * 100,
            );

            const quantidadeExtra =
              quantidadeTotal - quantidadeMinima;

            const totalCentavos =
              precoKitCentavos +
              quantidadeExtra * precoUnitarioCentavos;

            const valorBasePorPeca = Math.floor(
              precoKitCentavos / quantidadeMinima,
            );

            const restoCentavos =
              precoKitCentavos % quantidadeMinima;

            let posicao = 0;

            valoresPorVariante = itens.map((item) => {
              let valorItem = 0;

              for (
                let i = 0;
                i < item.quantidade;
                i++
              ) {
                if (posicao < quantidadeMinima) {
                  valorItem +=
                    valorBasePorPeca +
                    (posicao < restoCentavos ? 1 : 0);
                } else {
                  valorItem += precoUnitarioCentavos;
                }

                posicao++;
              }

              return valorItem;
            });

            const somaDistribuida = valoresPorVariante.reduce(
              (total, valor) => total + valor,
              0,
            );

            if (somaDistribuida !== totalCentavos) {
              throw new BadRequestException(
                'Não foi possível calcular o valor do kit.',
              );
            }
          } else {
            valoresPorVariante = itens.map(
              (item) =>
                item.quantidade * precoUnitarioCentavos,
            );
          }

          itens.forEach((item, index) => {
            const variante = variantesPorId.get(
              item.varianteId,
            )!;

            const valorItemCentavos =
              valoresPorVariante[index];

            const valorItem = valorItemCentavos / 100;

            const precoMedio =
              valorItemCentavos / item.quantidade / 100;

            itensPedido.push({
              varianteId: variante.id,
              quantidade: item.quantidade,
              precoUnitario: Number(precoMedio.toFixed(2)),
              subtotal: Number(valorItem.toFixed(2)),
              nomeProduto: produto.nome,
              tamanho: variante.tamanho.nome,
              cor: variante.cor.nome,
              sku: variante.sku,
            });

            subtotalCentavos += valorItemCentavos;
          });
        }

        const subtotal = subtotalCentavos / 100;

        const valorFrete =
          dados.tipoEntrega === 'ENVIO'
            ? calcularFretePorEstado(
                dados.endereco!.estado,
                dados.endereco!.cidade,
              )
            : 0;

        const desconto = 0;
        const total = subtotal + valorFrete - desconto;

        const cliente = await tx.cliente.create({
          data: {
            nome: dados.cliente.nome,
            email: dados.cliente.email,
            telefone: dados.cliente.telefone,
            cpf: dados.cliente.cpf,
          },
        });

        const numeroPedido =
          `CONF-${Date.now()}-${randomUUID()
            .slice(0, 6)
            .toUpperCase()}`;

        const pedido = await tx.pedido.create({
          data: {
            numero: numeroPedido,
            status: 'AGUARDANDO_PAGAMENTO',
            subtotal,
            valorFrete,
            desconto,
            total,
            tipoEntrega: dados.tipoEntrega,
            clienteId: cliente.id,

            itens: {
              create: itensPedido.map((item) => ({
                varianteId: item.varianteId,
                quantidade: item.quantidade,
                precoUnitario: item.precoUnitario,
                subtotal: item.subtotal,
                nomeProduto: item.nomeProduto,
                tamanho: item.tamanho,
                cor: item.cor,
                sku: item.sku,
              })),
            },

            pagamento: {
              create: {
                forma: dados.formaPagamento,
                status: 'PENDENTE',
                valor: total,
              },
            },

            entrega: {
              create: {
                tipo: dados.tipoEntrega,
                status:
                  dados.tipoEntrega === 'RETIRADA'
                    ? 'AGUARDANDO_RETIRADA'
                    : 'PENDENTE',

                ...(dados.tipoEntrega === 'ENVIO'
                  ? {
                      cep: dados.endereco!.cep,
                      logradouro: dados.endereco!.logradouro,
                      numero: dados.endereco!.numero,
                      complemento: dados.endereco!.complemento,
                      bairro: dados.endereco!.bairro,
                      cidade: dados.endereco!.cidade,
                      estado: dados.endereco!.estado.toUpperCase(),
                    }
                  : {}),
              },
            },
          },

          include: {
            itens: true,
            pagamento: true,
            entrega: true,
            cliente: true,
          },
        });

        return pedido;
      },
    );

    return resultado;
  }

  async confirmarPagamento(
    pedidoId: number,
    transactionId: string,
  ) {
    if (!transactionId?.trim()) {
      throw new BadRequestException(
        'Identificador da transação não informado.',
      );
    }

    for (let tentativa = 1; tentativa <= 3; tentativa++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const pedido = await tx.pedido.findUnique({
              where: { id: pedidoId },
              include: {
                itens: true,
                pagamento: true,
              },
            });

            if (!pedido) {
              throw new NotFoundException(
                'Pedido não encontrado.',
              );
            }

            if (!pedido.pagamento) {
              throw new NotFoundException(
                'Pagamento não encontrado para este pedido.',
              );
            }

            if (pedido.pagamento.status === 'APROVADO') {
              if (
                pedido.pagamento.transacaoId === transactionId
              ) {
                return tx.pedido.findUnique({
                  where: { id: pedidoId },
                  include: {
                    cliente: true,
                    itens: true,
                    pagamento: true,
                    entrega: true,
                  },
                });
              }

              throw new BadRequestException(
                'Este pedido já possui um pagamento aprovado.',
              );
            }

            if (
              pedido.status !== 'AGUARDANDO_PAGAMENTO' ||
              pedido.pagamento.status !== 'PENDENTE'
            ) {
              throw new BadRequestException(
                'Este pedido não está aguardando pagamento.',
              );
            }

            const pagamentoAtualizado =
              await tx.pagamento.updateMany({
                where: {
                  pedidoId,
                  status: 'PENDENTE',
                },
                data: {
                  status: 'APROVADO',
                  transacaoId: transactionId,
                  pagoEm: new Date(),
                },
              });

            if (pagamentoAtualizado.count === 0) {
              throw new BadRequestException(
                'O pagamento já foi processado ou não está pendente.',
              );
            }

            for (const item of pedido.itens) {
              const estoqueAtualizado =
                await tx.produtoVariante.updateMany({
                  where: {
                    id: item.varianteId,
                    estoque: {
                      gte: item.quantidade,
                    },
                  },
                  data: {
                    estoque: {
                      decrement: item.quantidade,
                    },
                  },
                });

              if (estoqueAtualizado.count === 0) {
                throw new BadRequestException(
                  `Estoque insuficiente para o produto ${item.nomeProduto}.`,
                );
              }
            }

            return tx.pedido.update({
              where: { id: pedidoId },
              data: { status: 'PAGO' },
              include: {
                cliente: true,
                itens: true,
                pagamento: true,
                entrega: true,
              },
            });
          },
          {
            isolationLevel: 'Serializable',
          },
        );
      } catch (erro) {
        const codigoErro = (
          erro as { code?: string }
        )?.code;

        if (codigoErro !== 'P2034') {
          throw erro;
        }

        if (tentativa === 3) {
          throw erro;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 100 * tentativa),
        );
      }
    }

    throw new BadRequestException(
      'Não foi possível processar o pagamento após várias tentativas.',
    );
  }

  async cancelar(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({
        where: { id },
        include: {
          itens: true,
          pagamento: true,
          entrega: true,
        },
      });

      if (!pedido) {
        throw new NotFoundException(
          'Pedido não encontrado.',
        );
      }

      if (pedido.status === 'CANCELADO') {
        return tx.pedido.findUnique({
          where: { id },
          include: {
            cliente: true,
            itens: true,
            pagamento: true,
            entrega: true,
          },
        });
      }

      if (
        [
          'EM_PREPARACAO',
          'PRONTO_PARA_RETIRADA',
          'ENVIADO',
          'ENTREGUE',
        ].includes(pedido.status)
      ) {
        throw new BadRequestException(
          'Este pedido não pode ser cancelado neste estágio.',
        );
      }

      if (pedido.pagamento?.status === 'APROVADO') {
        for (const item of pedido.itens) {
          await tx.produtoVariante.update({
            where: { id: item.varianteId },
            data: {
              estoque: {
                increment: item.quantidade,
              },
            },
          });
        }

        await tx.pagamento.update({
          where: { pedidoId: id },
          data: { status: 'CANCELADO' },
        });
      } else if (pedido.pagamento) {
        await tx.pagamento.update({
          where: { pedidoId: id },
          data: { status: 'CANCELADO' },
        });
      }

      await tx.entrega.update({
        where: { pedidoId: id },
        data: { status: 'CANCELADO' },
      });

      return tx.pedido.update({
        where: { id },
        data: { status: 'CANCELADO' },
        include: {
          cliente: true,
          itens: true,
          pagamento: true,
          entrega: true,
        },
      });
    });
  }

  async listar() {
    return this.prisma.pedido.findMany({
      orderBy: {
        criadoEm: 'desc',
      },
      include: {
        cliente: true,
        itens: true,
        pagamento: true,
        entrega: true,
      },
    });
  }

  async buscarPorId(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: {
        cliente: true,
        itens: true,
        pagamento: true,
        entrega: true,
      },
    });

    if (!pedido) {
      throw new NotFoundException(
        'Pedido não encontrado.',
      );
    }

    return pedido;
  }

  async consultarStatusPublico(numero: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { numero },
      select: {
        numero: true,
        status: true,
        pagamento: {
          select: {
            status: true,
            pagoEm: true,
          },
        },
      },
    });

    if (!pedido) {
      throw new NotFoundException(
        'Pedido não encontrado.',
      );
    }

    return {
      numero: pedido.numero,
      status: pedido.status,
      pagamento: pedido.pagamento?.status ?? 'PENDENTE',
      pagoEm: pedido.pagamento?.pagoEm ?? null,
    };
  }

  async alterarStatus(id: number, status: string) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: { pagamento: true },
    });

    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    if (status === 'PAGO') {
      throw new BadRequestException(
        'O pagamento só pode ser confirmado pelo gateway de pagamento.',
      );
    }

    const statusPermitidos = [
      'EM_PREPARACAO',
      'PRONTO_PARA_RETIRADA',
      'ENVIADO',
      'ENTREGUE',
      'CANCELADO',
    ];

    if (!statusPermitidos.includes(status)) {
      throw new BadRequestException('Status de pedido inválido.');
    }

    if (
      [
        'EM_PREPARACAO',
        'PRONTO_PARA_RETIRADA',
        'ENVIADO',
        'ENTREGUE',
      ].includes(status) &&
      pedido.pagamento?.status !== 'APROVADO'
    ) {
      throw new BadRequestException(
        'O pedido precisa ter pagamento aprovado antes de avançar.',
      );
    }

    if (
      pedido.status === 'CANCELADO' ||
      pedido.status === 'ENTREGUE'
    ) {
      throw new BadRequestException(
        'Não é possível alterar um pedido cancelado ou entregue.',
      );
    }

    return this.prisma.pedido.update({
      where: { id },
      data: { status: status as any },
      include: {
        cliente: true,
        itens: true,
        pagamento: true,
        entrega: true,
      },
    });
  }
}

