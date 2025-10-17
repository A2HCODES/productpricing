-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ProductPrice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "productId" INTEGER NOT NULL,
    "customerTypeId" INTEGER NOT NULL,
    "price" REAL NOT NULL,
    "bonus" INTEGER,
    CONSTRAINT "ProductPrice_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductPrice_customerTypeId_fkey" FOREIGN KEY ("customerTypeId") REFERENCES "CustomerType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ProductPrice" ("bonus", "customerTypeId", "id", "price", "productId") SELECT "bonus", "customerTypeId", "id", "price", "productId" FROM "ProductPrice";
DROP TABLE "ProductPrice";
ALTER TABLE "new_ProductPrice" RENAME TO "ProductPrice";
CREATE UNIQUE INDEX "ProductPrice_productId_customerTypeId_price_bonus_key" ON "ProductPrice"("productId", "customerTypeId", "price", "bonus");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
