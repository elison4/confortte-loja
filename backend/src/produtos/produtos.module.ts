import { Module } from "@nestjs/common";
import { ProdutosService } from "./produtos.service";
import { ProdutosController } from "./produtos.controller";
import { UploadsModule } from "../uploads/uploads.module";
import { AuthModule } from "../auth/auth.module";
@Module({ imports: [UploadsModule, AuthModule], providers: [ProdutosService], controllers: [ProdutosController] })
export class ProdutosModule {}
