/*
  Warnings:

  - Added the required column `month` to the `Expense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `year` to the `Expense` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Expense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "item" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'FOOD',
    "amount" REAL NOT NULL,
    "quantity" REAL,
    "notes" TEXT,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "buyerId" TEXT NOT NULL,
    "reimbursementStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "reimbursedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Expense_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Expense" ("amount", "buyerId", "category", "createdAt", "id", "item", "notes", "quantity", "reimbursedAt", "reimbursementStatus") SELECT "amount", "buyerId", "category", "createdAt", "id", "item", "notes", "quantity", "reimbursedAt", "reimbursementStatus" FROM "Expense";
DROP TABLE "Expense";
ALTER TABLE "new_Expense" RENAME TO "Expense";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
