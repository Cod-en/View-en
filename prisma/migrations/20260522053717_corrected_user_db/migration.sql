/*
  Warnings:

  - You are about to drop the column `chatMemeberChatId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the column `chatMemeberUserId` on the `Message` table. All the data in the column will be lost.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_CategoryToFAQ` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `chatMemeber` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `orgMemeber` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `projectMemeber` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[subname]` on the table `user` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `chatMemberChatId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `chatMemberUserId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subname` to the `user` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NOTIFICATIONCLASS" ADD VALUE 'BLOCK';
ALTER TYPE "NOTIFICATIONCLASS" ADD VALUE 'UPDATE';
ALTER TYPE "NOTIFICATIONCLASS" ADD VALUE 'RESPONSE';

-- AlterEnum
ALTER TYPE "NOTIFICATIONTYPE" ADD VALUE 'CONTACT';

-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_chatMemeberUserId_chatMemeberChatId_fkey";

-- DropForeignKey
ALTER TABLE "_CategoryToFAQ" DROP CONSTRAINT "_CategoryToFAQ_A_fkey";

-- DropForeignKey
ALTER TABLE "_CategoryToFAQ" DROP CONSTRAINT "_CategoryToFAQ_B_fkey";

-- DropForeignKey
ALTER TABLE "chatMemeber" DROP CONSTRAINT "chatMemeber_chatId_fkey";

-- DropForeignKey
ALTER TABLE "orgMemeber" DROP CONSTRAINT "orgMemeber_userId_fkey";

-- DropForeignKey
ALTER TABLE "projectMemeber" DROP CONSTRAINT "projectMemeber_projectId_fkey";

-- AlterTable
ALTER TABLE "FAQ" ADD COLUMN     "category" TEXT[];

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "chatMemeberChatId",
DROP COLUMN "chatMemeberUserId",
ADD COLUMN     "chatMemberChatId" TEXT NOT NULL,
ADD COLUMN     "chatMemberUserId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "OrgSubscriptions" ADD COLUMN     "discount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "ProjectSubscriptions" ADD COLUMN     "discount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "subname" TEXT NOT NULL,
ALTER COLUMN "passkey" SET DATA TYPE TEXT,
ALTER COLUMN "tag" DROP DEFAULT;

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "_CategoryToFAQ";

-- DropTable
DROP TABLE "chatMemeber";

-- DropTable
DROP TABLE "orgMemeber";

-- DropTable
DROP TABLE "projectMemeber";

-- CreateTable
CREATE TABLE "orgMember" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orgMember_pkey" PRIMARY KEY ("userId","orgId")
);

-- CreateTable
CREATE TABLE "projectMember" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projectMember_pkey" PRIMARY KEY ("userId","projectId")
);

-- CreateTable
CREATE TABLE "chatMember" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chatMember_pkey" PRIMARY KEY ("userId","chatId")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_subname_key" ON "user"("subname");

-- AddForeignKey
ALTER TABLE "orgMember" ADD CONSTRAINT "orgMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projectMember" ADD CONSTRAINT "projectMember_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMember" ADD CONSTRAINT "chatMember_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_chatMemberUserId_chatMemberChatId_fkey" FOREIGN KEY ("chatMemberUserId", "chatMemberChatId") REFERENCES "chatMember"("userId", "chatId") ON DELETE RESTRICT ON UPDATE CASCADE;
