-- CreateEnum
CREATE TYPE "CodeType" AS ENUM ('FILE', 'FOLDER');

-- CreateEnum
CREATE TYPE "MIRROR" AS ENUM ('ALL', 'NONE', 'USERS');

-- CreateEnum
CREATE TYPE "STATUS" AS ENUM ('FAILED', 'SUCCESS', 'PENDING');

-- CreateEnum
CREATE TYPE "Type" AS ENUM ('ORG', 'OWNER', 'REGULAR');

-- CreateEnum
CREATE TYPE "SandboxStatus" AS ENUM ('QUEUED', 'ACTIVE', 'FAILED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('BASIC', 'OWNER', 'EDITOR', 'CONTRIBUTOR');

-- CreateEnum
CREATE TYPE "CONTENT" AS ENUM ('IMG', 'TEXT', 'VIDEO', 'AUDIO');

-- CreateEnum
CREATE TYPE "CONTACT" AS ENUM ('REPORT', 'MESSAGE', 'ENQUIRY', 'FEEDBACK');

-- CreateEnum
CREATE TYPE "Provider" AS ENUM ('GOOGLE', 'CUSTOM', 'GITHUB', 'DISCORD');

-- CreateEnum
CREATE TYPE "SubscriptionTags" AS ENUM ('PRO', 'MAX', 'NONE', 'BASIC', 'STANDARD', 'DEVELOPMENT');

-- CreateEnum
CREATE TYPE "CodeLanguage" AS ENUM ('JS', 'TS', 'PY', 'CPP', 'CSS', 'JAVA', 'HTML', 'JSON', 'OTHER', 'MARKDOWN');

-- CreateEnum
CREATE TYPE "NOTIFICATIONTYPE" AS ENUM ('LOGIN', 'PROFILE');

-- CreateEnum
CREATE TYPE "NOTIFICATIONCLASS" AS ENUM ('SIGNUP', 'REQUEST', 'RECOVERY');

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "status" "STATUS" NOT NULL,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "projectId" TEXT,
    "payerId" TEXT NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Logs" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "name" TEXT NOT NULL,
    "id" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FAQ" (
    "id" TEXT NOT NULL,
    "answer" TEXT,
    "question" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FAQ_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ViewKey" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ViewKey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orgMemeber" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orgMemeber_pkey" PRIMARY KEY ("userId","orgId")
);

-- CreateTable
CREATE TABLE "projectMemeber" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "projectId" TEXT NOT NULL,

    CONSTRAINT "projectMemeber_pkey" PRIMARY KEY ("userId","projectId")
);

-- CreateTable
CREATE TABLE "chatMemeber" (
    "role" "Role" NOT NULL,
    "name" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "messageId" TEXT,

    CONSTRAINT "chatMemeber_pkey" PRIMARY KEY ("userId","chatId")
);

-- CreateTable
CREATE TABLE "Chats" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "chatId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "type" "CONTENT" NOT NULL DEFAULT 'TEXT',
    "content" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contacts" (
    "replies" INTEGER NOT NULL DEFAULT 0,
    "id" TEXT NOT NULL,
    "type" "CONTACT" NOT NULL DEFAULT 'MESSAGE',
    "email" TEXT,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "senderId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "type" "NOTIFICATIONTYPE" NOT NULL,
    "class" "NOTIFICATIONCLASS" NOT NULL,
    "content" TEXT NOT NULL,
    "link" TEXT,
    "userId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OTP" (
    "code" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "expired" BOOLEAN NOT NULL DEFAULT false,
    "targetId" TEXT NOT NULL,
    "validity" INTEGER NOT NULL DEFAULT 5,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" TEXT NOT NULL,

    CONSTRAINT "OTP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "status" "STATUS" NOT NULL,
    "type" TEXT NOT NULL,
    "class" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "userId" TEXT,
    "projectId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrgSubscriptions" (
    "maxMembers" INTEGER NOT NULL DEFAULT 2,
    "editors" INTEGER NOT NULL DEFAULT 1,
    "price" INTEGER NOT NULL DEFAULT 10,
    "maxViewKeys" INTEGER,
    "id" TEXT NOT NULL,
    "tag" "SubscriptionTags" NOT NULL DEFAULT 'BASIC',

    CONSTRAINT "OrgSubscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectSubscriptions" (
    "maxMembers" INTEGER NOT NULL DEFAULT 2,
    "editors" INTEGER NOT NULL DEFAULT 1,
    "price" INTEGER NOT NULL DEFAULT 10,
    "maxViewKeys" INTEGER,
    "id" TEXT NOT NULL,
    "tag" "SubscriptionTags" NOT NULL DEFAULT 'BASIC',

    CONSTRAINT "ProjectSubscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sandbox" (
    "id" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "status" "SandboxStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "projectId" TEXT NOT NULL,

    CONSTRAINT "Sandbox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Code" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "CodeType" NOT NULL,
    "path" TEXT NOT NULL,
    "language" "CodeLanguage",
    "content" TEXT,
    "projectId" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Code_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "icon" TEXT,
    "views" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "ownerType" "Type" NOT NULL DEFAULT 'REGULAR',
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "keyRequired" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subscriptionsId" TEXT,
    "about" TEXT,
    "concept" TEXT,
    "allowMirror" "MIRROR" NOT NULL DEFAULT 'NONE',
    "lastRun" TIMESTAMP(3),
    "inMist" BOOLEAN DEFAULT false,
    "tag" "SubscriptionTags" NOT NULL DEFAULT 'BASIC',
    "expiry" TIMESTAMP(3),
    "streak" INTEGER DEFAULT 0,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "passkey" INTEGER,
    "type" "Type" NOT NULL DEFAULT 'REGULAR',
    "blurred" BOOLEAN NOT NULL DEFAULT false,
    "provider" "Provider" NOT NULL DEFAULT 'CUSTOM',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "inMist" BOOLEAN DEFAULT false,
    "tag" "SubscriptionTags" DEFAULT 'NONE',
    "expiry" TIMESTAMP(3),
    "streak" INTEGER DEFAULT 0,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CategoryToFAQ" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CategoryToFAQ_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "FAQ_question_key" ON "FAQ"("question");

-- CreateIndex
CREATE UNIQUE INDEX "ViewKey_projectId_key" ON "ViewKey"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "ViewKey_key_projectId_key" ON "ViewKey"("key", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "Chats_targetId_key" ON "Chats"("targetId");

-- CreateIndex
CREATE UNIQUE INDEX "OTP_code_key" ON "OTP"("code");

-- CreateIndex
CREATE UNIQUE INDEX "OrgSubscriptions_tag_key" ON "OrgSubscriptions"("tag");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectSubscriptions_tag_key" ON "ProjectSubscriptions"("tag");

-- CreateIndex
CREATE INDEX "Code_parentId_idx" ON "Code"("parentId");

-- CreateIndex
CREATE INDEX "Code_projectId_idx" ON "Code"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "Code_name_parentId_key" ON "Code"("name", "parentId");

-- CreateIndex
CREATE UNIQUE INDEX "user_name_key" ON "user"("name");

-- CreateIndex
CREATE INDEX "_CategoryToFAQ_B_index" ON "_CategoryToFAQ"("B");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_payerId_fkey" FOREIGN KEY ("payerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Logs" ADD CONSTRAINT "Logs_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ViewKey" ADD CONSTRAINT "ViewKey_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orgMemeber" ADD CONSTRAINT "orgMemeber_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projectMemeber" ADD CONSTRAINT "projectMemeber_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMemeber" ADD CONSTRAINT "chatMemeber_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMemeber" ADD CONSTRAINT "chatMemeber_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chats"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sandbox" ADD CONSTRAINT "Sandbox_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Code" ADD CONSTRAINT "Code_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Code" ADD CONSTRAINT "Code_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Code"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_subscriptionsId_fkey" FOREIGN KEY ("subscriptionsId") REFERENCES "ProjectSubscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_tag_fkey" FOREIGN KEY ("tag") REFERENCES "OrgSubscriptions"("tag") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToFAQ" ADD CONSTRAINT "_CategoryToFAQ_A_fkey" FOREIGN KEY ("A") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToFAQ" ADD CONSTRAINT "_CategoryToFAQ_B_fkey" FOREIGN KEY ("B") REFERENCES "FAQ"("id") ON DELETE CASCADE ON UPDATE CASCADE;
