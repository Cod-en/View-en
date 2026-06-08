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
export const Code = prisma.cODE
export const Docs = prisma.dOCS
export const Logs = prisma.lOGS
export const User = prisma.uSER
export const Help = prisma.hELPS
export const Chats = prisma.cHATS
export const Message = prisma.mESSAGE
export const Project = prisma.pROJECT
export const publish = prisma.pUBLISH
export const Sandbox = prisma.sANDBOX
export const Viewkey = prisma.vIEWKEY
export const History = prisma.aCTIVITY
export const Contacts = prisma.cONTACTS
export const Payments = prisma.pAYMENTS
export const Orgmember = prisma.oRGMEMBER
export const Chatmember = prisma.cHATMEMBER
export const Notification = prisma.nOTIFICATION
export const Publishcodes = prisma.pUBLISHCODES
export const Collaborators = prisma.cOLLABORATORS
export const Projectmember = prisma.pROJECTMEMBER
export const Projecttimeline = prisma.pROJECTTIMELINE
export const Orgsubscription = prisma.oRGSUBSCRIPTIONS
export const Acitivitytimeline = prisma.aCTIVITYTIMELINE
export const Projectsubscription = prisma.pROJECTSUBSCRIPTIONS
