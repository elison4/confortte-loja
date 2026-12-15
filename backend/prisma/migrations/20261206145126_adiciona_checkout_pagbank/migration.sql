/*
  Warnings:

  - A unique constraint covering the columns `[checkout_id]` on the table `pagamentos` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "pagamentos" ADD COLUMN     "checkout_id" TEXT,
ADD COLUMN     "checkout_url" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "pagamentos_checkout_id_key" ON "pagamentos"("checkout_id");
