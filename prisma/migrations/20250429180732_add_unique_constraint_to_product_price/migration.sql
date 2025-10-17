/*
  Warnings:

  - A unique constraint covering the columns `[productId,customerTypeId]` on the table `ProductPrice` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ProductPrice_productId_customerTypeId_key" ON "ProductPrice"("productId", "customerTypeId");
