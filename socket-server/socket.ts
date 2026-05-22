import fs from "fs"
import dotenv from "dotenv"
import bcrypt from "bcrypt"
import { getToken } from "next-auth/jwt";
import { createServer } from "node:http";
import { Server , Socket } from "socket.io"
import { orgMember, projectMember } from "../types"
import { User , Orgmember , Projectmember } from "../prisma/models"

dotenv.config()
const url = process.env.NEXTAUTH_URL || ""
const hostname = process.env.HOSTNAME || "localhost"
const port = parseInt(process.env.PORT || "6000", 10 )

const app = async () => {

  const httpServer = createServer(( req , res ) => {
    // send favicon.ico  
    if (req.url === "/favicon.ico") {
      try {
        const favicon = fs.readFileSync("./favicon.ico");
        res.writeHead(200, { "Content-Type": "image/x-icon" });
        return res.end(favicon);
      } catch {
        res.writeHead(404)
        return res.end()
      }
    }
  })

  const io = new Server(httpServer, {
    cors: {
      origin: [ url || ""],
      credentials: true,
    },
  })
  const rate = new Map();

  function allow( socket: Socket ) {
    const now = Date.now();
    const last = rate.get(socket.id) || 0;

    if (now - last < 300) return false;
    rate.set(socket.id, now);
    return true;
  }


  io.use(async (socket, next) => {
    try {
      const req = socket.request as any;

      const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
      });

      if (!token) return next( new Error("UNAUTHORIZED"));

      socket.data.user = {
        id: token.id,
        role: token.type ?? "REGULAR",
      }

      next();
    } catch {
      next( new Error("UNAUTHORIZED") );
    }
  })

  io.on("connection", async ( socket ) => {
    console.log( "Socket connected:", socket.id )
    try {
      let searchname: boolean
      let searchmail: boolean

      const user = await User.findUnique({
        where: { id: socket.data.user.id },
      })
      const orgs = await Orgmember.findMany({
        where: { userId: user?.id }
      })
      const projects = await Projectmember.findMany({
        where: { userId: user?.id }
      })
      
      socket.join(`user:${user?.id}`)
      if ( user?.type === 'OWNER' ) socket.join("admin")
      if ( user ) orgs.forEach(( org: orgMember )=> socket.join(`orgs:${org.orgId}`))
      if ( user ) projects.forEach(( project: projectMember )=> socket.join(`projects:${project.projectId}`))
      
      socket.on("read-notification", ()=> io.to(`user:${user?.id}`).emit("notification-read"))
      
      socket.on("name-search", async ()=>{
        try {
          if ( searchname || !allow(socket)) return
          searchname = true
          const names = await User.findMany({
            select: { name: true }
          })
          searchname = false
          return socket.emit("names", names )
        }
        catch {
          socket.emit("name-error")
        }
      })

      socket.on("mail-search", async ()=>{
        try {
          if ( searchmail || !allow(socket)) return
          searchmail = true
          const mails = await User.findMany({
            select: { email: true }
          })
          searchmail = false
          return socket.emit("mails", mails )
        }
        catch {
          socket.emit("mails-error")
        }
      })

      socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id )
      })
    } catch (error) {
      socket.disconnect()
    }
  })

  httpServer.listen(port, () => console.log(`Socket server running on http://${hostname}:${port}`))
}

app()