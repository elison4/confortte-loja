-- AlterTable
ALTER TABLE "produto_imagens" ADD COLUMN     "cor_id" INTEGER;

-- CreateIndex
CREATE INDEX "produto_imagens_cor_id_idx" ON "produto_imagens"("cor_id");

-- AddForeignKey
ALTER TABLE "produto_imagens" ADD CONSTRAINT "produto_imagens_cor_id_fkey" FOREIGN KEY ("cor_id") REFERENCES "cores"("id") ON DELETE SET NULL ON UPDATE CASCADE;
