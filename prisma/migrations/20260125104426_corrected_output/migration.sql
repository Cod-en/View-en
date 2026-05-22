/*
  Warnings:

  - You are about to drop the column `messageId` on the `chatMemeber` table. All the data in the column will be lost.
  - Added the required column `chatMemeberChatId` to the `Message` table without a default value. This is not possible if the table is not empty.
  - Added the required column `chatMemeberUserId` to the `Message` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "chatMemeber" DROP CONSTRAINT "chatMemeber_messageId_fkey";

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "chatMemeberChatId" TEXT NOT NULL,
ADD COLUMN     "chatMemeberUserId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "chatMemeber" DROP COLUMN "messageId";

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "visible" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Docs" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Docs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Help" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Help_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_chatMemeberUserId_chatMemeberChatId_fkey" FOREIGN KEY ("chatMemeberUserId", "chatMemeberChatId") REFERENCES "chatMemeber"("userId", "chatId") ON DELETE RESTRICT ON UPDATE CASCADE;
