/*
  Warnings:

  - A unique constraint covering the columns `[productId,customerTypeId,price,bonus]` on the table `ProductPrice` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "ProductPrice_productId_customerTypeId_key";

-- CreateIndex
CREATE UNIQUE INDEX "ProductPrice_productId_customerTypeId_price_bonus_key" ON "ProductPrice"("productId", "customerTypeId", "price", "bonus");
