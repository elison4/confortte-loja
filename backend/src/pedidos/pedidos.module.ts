import { Module } from '@nestjs/common';
import { PedidosController } from './pedidos.controller';
import { PedidosService } from './pedidos.service';
import { MercadoPagoService } from '../pagamentos/mercadopago.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [PedidosController],
  providers: [PedidosService, MercadoPagoService],
  exports: [PedidosService, MercadoPagoService],
})
export class PedidosModule {}
