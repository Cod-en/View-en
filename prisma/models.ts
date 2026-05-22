import dotenv from "dotenv"
import { PrismaClient } from "../generated/prisma"
import { withAccelerate } from "@prisma/extension-accelerate"

dotenv.config()

const globalForPrisma = global as unknown as {
  prisma: undefined | PrismaClient
}

export const basePrisma = globalForPrisma.prisma || new PrismaClient({
  errorFormat: "pretty",
  accelerateUrl: process.env.DATABASE_URL,
  log: [
    { "emit": "event", "level": "query" },
    { "emit": "stdout", "level": "info" },
    { "emit": "stdout", "level": "warn" },
    { "emit": "stdout", "level": "error" }
  ],
})

export const prisma = basePrisma.$extends(withAccelerate())

if ( process.env.HOSTAME === 'localhost' ) globalForPrisma.prisma = basePrisma

export const FAQ = prisma.fAQ
export const OTP = prisma.oTP
export const Docs = prisma.docs
export const Help = prisma.help
export const User = prisma.user
export const Logs = prisma.logs
export const Code = prisma.code
export const Chats = prisma.chats
export const Project = prisma.project
export const Message = prisma.message
export const Sandbox = prisma.sandbox
export const Viewkey = prisma.viewKey
export const History = prisma.activity
export const Payments = prisma.payment
export const Contacts = prisma.contacts
export const Orgmember = prisma.orgMember
export const Chatmember = prisma.chatMember
export const Notification = prisma.notification
export const Projectmember = prisma.projectMember
export const Orgsubscription = prisma.orgSubscriptions
export const Projectsubscription = prisma.projectSubscriptions