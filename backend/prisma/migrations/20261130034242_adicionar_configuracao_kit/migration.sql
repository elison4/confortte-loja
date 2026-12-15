-- CreateEnum
CREATE TYPE "TipoVendaProduto" AS ENUM ('UNIDADE', 'KIT');

-- AlterTable
ALTER TABLE "produtos" ADD COLUMN     "permite_mistura" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "preco_kit" DECIMAL(10,2),
ADD COLUMN     "quantidade_minima" INTEGER,
ADD COLUMN     "tipo_venda" "TipoVendaProduto" NOT NULL DEFAULT 'UNIDADE';
