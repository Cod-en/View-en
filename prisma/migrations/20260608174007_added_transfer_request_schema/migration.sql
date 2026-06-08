/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `PROJECT` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[subname]` on the table `PROJECT` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `subname` to the `PROJECT` table without a default value. This is not possible if the table is not empty.
  - Added the required column `autoAddOn` to the `USER` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "tTYPES" AS ENUM ('USER', 'PROJECT');

-- CreateEnum
CREATE TYPE "rTYPE" AS ENUM ('TRANSFER', 'MEMBERSHIP', 'RECRUITMENT', 'COLLABORATION', 'ROLE_TRANSFER');

-- AlterEnum
ALTER TYPE "EXTRACLASS" ADD VALUE 'TRANSFER';

-- AlterEnum
ALTER TYPE "UPDATECLASS" ADD VALUE 'TRANSFER';

-- AlterEnum
ALTER TYPE "UPDATETYPE" ADD VALUE 'TRANSFER';

-- AlterTable
ALTER TABLE "ACTIVITYTIMELINE" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "CHATMEMBER" ADD COLUMN     "objIcon" TEXT,
ADD COLUMN     "userIcon" TEXT;

-- AlterTable
ALTER TABLE "ORGMEMBER" ADD COLUMN     "objIcon" TEXT,
ADD COLUMN     "userIcon" TEXT;

-- AlterTable
ALTER TABLE "PROJECT" ADD COLUMN     "subname" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "PROJECTMEMBER" ADD COLUMN     "objIcon" TEXT,
ADD COLUMN     "userIcon" TEXT;

-- AlterTable
ALTER TABLE "PROJECTTIMELINE" ADD COLUMN     "orgId" TEXT;

-- AlterTable
ALTER TABLE "USER" ADD COLUMN     "autoAddOn" BOOLEAN NOT NULL;

-- CreateTable
CREATE TABLE "Collaborator" (
    "name" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "objIcon" TEXT,
    "userIcon" TEXT
);

-- CreateTable
CREATE TABLE "REQUEST" (
    "id" TEXT NOT NULL,
    "type" "rTYPE" NOT NULL,
    "status" "STATUS" NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "from" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "towards" TEXT NOT NULL,
    "promise" TEXT,
    "username" TEXT,
    "ownername" TEXT NOT NULL,
    "targetname" TEXT,

    CONSTRAINT "REQUEST_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TRANSFER" (
    "id" TEXT NOT NULL,
    "type" "tTYPES" NOT NULL,
    "leafId" TEXT,
    "userId" TEXT,
    "ownerId" TEXT NOT NULL,
    "leafname" TEXT,
    "username" TEXT,
    "ownername" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TRANSFER_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Collaborator_userId_projectId_idx" ON "Collaborator"("userId", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "Collaborator_userId_projectId_key" ON "Collaborator"("userId", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "TRANSFER_ownerId_userId_leafId_key" ON "TRANSFER"("ownerId", "userId", "leafId");

-- CreateIndex
CREATE UNIQUE INDEX "PROJECT_name_key" ON "PROJECT"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PROJECT_subname_key" ON "PROJECT"("subname");

-- AddForeignKey
ALTER TABLE "Collaborator" ADD CONSTRAINT "Collaborator_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "PROJECT"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collaborator" ADD CONSTRAINT "Collaborator_userId_fkey" FOREIGN KEY ("userId") REFERENCES "USER"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TRANSFER" ADD CONSTRAINT "TRANSFER_leafId_fkey" FOREIGN KEY ("leafId") REFERENCES "PROJECT"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TRANSFER" ADD CONSTRAINT "TRANSFER_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "USER"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TRANSFER" ADD CONSTRAINT "TRANSFER_userId_fkey" FOREIGN KEY ("userId") REFERENCES "USER"("id") ON DELETE SET NULL ON UPDATE CASCADE;
