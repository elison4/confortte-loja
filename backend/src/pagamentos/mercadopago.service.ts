import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  MercadoPagoConfig,
  Preference,
  Payment,
  WebhookSignatureValidator,
} from 'mercadopago';

import { PrismaService } from '../prisma/prisma.service';
import { PedidosService } from '../pedidos/pedidos.service';

@Injectable()
export class MercadoPagoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pedidosService: PedidosService,
  ) {}

  private obterCliente() {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    if (!accessToken) {
      throw new InternalServerErrorException(
        'MERCADOPAGO_ACCESS_TOKEN não configurado.',
      );
    }

    return new MercadoPagoConfig({
      accessToken,
      options: { timeout: 15000 },
    });
  }

  async criarCheckout(pedidoId: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: {
        cliente: true,
        itens: true,
        pagamento: true,
      },
    });

    if (!pedido) {
      throw new NotFoundException('Pedido não encontrado.');
    }

    if (!pedido.pagamento) {
      throw new NotFoundException(
        'Pagamento não encontrado para este pedido.',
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

    if (pedido.pagamento.checkoutUrl) {
      return {
        checkoutUrl: pedido.pagamento.checkoutUrl,
        checkoutId: pedido.pagamento.checkoutId,
      };
    }

    const frontendUrl = (
      process.env.FRONTEND_URL || 'http://localhost:5173'
    ).replace(/\/+$/, '');

    let notificationUrl: string | undefined;
    const backendPublicUrl = process.env.BACKEND_PUBLIC_URL;

    if (backendPublicUrl) {
      const url = new URL(backendPublicUrl);

      if (url.protocol !== 'https:') {
        throw new BadRequestException(
          'BACKEND_PUBLIC_URL precisa utilizar HTTPS.',
        );
      }

      notificationUrl =
        `${url.origin}/pedidos/mercadopago/webhook`;
    }

    const valorTotal = Number(pedido.total);

    if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
      throw new BadRequestException(
        'O valor do pedido é inválido.',
      );
    }

    const paymentMethods =
      pedido.pagamento.forma === 'PIX'
        ? {
            excluded_payment_types: [
              { id: 'credit_card' },
              { id: 'debit_card' },
              { id: 'ticket' },
            ],
          }
        : {
            excluded_payment_types: [
              { id: 'bank_transfer' },
              { id: 'ticket' },
              { id: 'debit_card' },
            ],
          };

    const body: any = {
      items: [
        {
          id: String(pedido.id),
          title: `Pedido Conforttê ${pedido.numero}`,
          description: 'Compra na loja Conforttê Peças Íntimas',
          quantity: 1,
          currency_id: 'BRL',
          unit_price: Number(valorTotal.toFixed(2)),
        },
      ],
      payer: {
        email: pedido.cliente.email,
      },
      external_reference: String(pedido.id),
      payment_methods: paymentMethods,
      back_urls: {
        success: `${frontendUrl}/confirmacao?pedido=${encodeURIComponent(pedido.numero)}`,
        pending: `${frontendUrl}/confirmacao?pedido=${encodeURIComponent(pedido.numero)}`,
        failure: `${frontendUrl}/confirmacao?pedido=${encodeURIComponent(pedido.numero)}`,
      },
    };

    if (notificationUrl) {
      body.notification_url = notificationUrl;
    }

    const preferenceClient = new Preference(this.obterCliente());

    let preference: any;

    try {
      preference = await preferenceClient.create({ body });
    } catch (error: any) {
      console.error("[Mercado Pago] Erro ao criar checkout:", error?.message, error?.status, error?.cause);
      throw new InternalServerErrorException(
        "Não foi possível criar o checkout no Mercado Pago.",
      );
    }

    if (!preference?.id || !preference?.init_point) {
      throw new InternalServerErrorException(
        'O Mercado Pago não retornou um checkout válido.',
      );
    }

    await this.prisma.pagamento.update({
      where: { pedidoId },
      data: {
        provedor: 'MERCADO_PAGO',
        checkoutId: String(preference.id),
        checkoutUrl: preference.init_point,
      },
    });

    return {
      checkoutId: String(preference.id),
      checkoutUrl: preference.init_point,
    };
  }

  async processarWebhook(
    assinatura: string,
    requestId: string,
    dataId: string,
  ) {
    const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;

    if (!secret) {
      throw new InternalServerErrorException(
        'MERCADOPAGO_WEBHOOK_SECRET não configurado.',
      );
    }

    if (!assinatura || !requestId || !dataId) {
      throw new UnauthorizedException(
        'Notificação do Mercado Pago incompleta.',
      );
    }

    try {
      await WebhookSignatureValidator.validate({
        xSignature: assinatura,
        xRequestId: requestId,
        dataId,
        secret,
        toleranceSeconds: 300,
      });
    } catch {
      throw new UnauthorizedException(
        'Assinatura do webhook inválida.',
      );
    }

    const paymentClient = new Payment(this.obterCliente());

    let pagamento: any;

    try {
      pagamento = await paymentClient.get({
        id: dataId,
      });
    } catch {
      throw new InternalServerErrorException(
        'Não foi possível consultar o pagamento no Mercado Pago.',
      );
    }

    if (pagamento.status !== 'approved') {
      return { recebido: true, aprovado: false };
    }

    const pedidoId = Number(pagamento.external_reference);

    if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
      throw new BadRequestException(
        'Referência do pedido inválida no pagamento.',
      );
    }

    const pedido = await this.prisma.pedido.findUnique({
      where: { id: pedidoId },
      include: {
        pagamento: true,
      },
    });

    if (!pedido || !pedido.pagamento) {
      throw new NotFoundException(
        'Pedido ou pagamento não encontrado.',
      );
    }

    if (pedido.pagamento.provedor !== 'MERCADO_PAGO') {
      throw new BadRequestException(
        'O pedido não pertence a esta integração de pagamento.',
      );
    }

    const valorPagoCentavos = Math.round(
      Number(pagamento.transaction_amount) * 100,
    );

    const valorPedidoCentavos = Math.round(
      Number(pedido.total) * 100,
    );

    if (
      pagamento.currency_id !== 'BRL' ||
      valorPagoCentavos !== valorPedidoCentavos
    ) {
      throw new BadRequestException(
        'O valor ou a moeda do pagamento não corresponde ao pedido.',
      );
    }

    await this.pedidosService.confirmarPagamento(
      pedidoId,
      String(pagamento.id),
    );

    return { recebido: true, aprovado: true };
  }
}
