import bcrypt from "bcrypt"
import NextAuth from "next-auth"
import { cookies } from "next/headers"
import { protect } from "@/utils/security"
import { NextResponse } from "next/server"
import Github from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import Discord from "next-auth/providers/discord"
import { NextApiRequest, NextApiResponse } from "next"
import { User as Client , PROVIDER } from "@/../types"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import { newDate , UpperCase , LowerCase } from "@/utils/functions"
import { basePrisma , User , History , Notification } from "@/../prisma/models"
import { createHistory, createNotification, directMail } from "@/utils/defaults"

const authHandler = async ( req: NextApiRequest , res: NextApiResponse ) => {

  const date = newDate()
  const cookie = await cookies()
  // Check OAuth users current credentials for recovery
  const cookiename = cookie.get("cookiename")?.value
  const cookiepass = cookie.get("cookiepass")?.value || ''

  // Check for recovery or login mode ad organizaton-choice cookie
  const isOrg = cookie.get("isorg")?.value === 'true';
  const isLogin = cookie.get("login")?.value === 'true';
  const isRecovery = cookie.get("recovery_mode")?.value === 'true';
  const isSignup = !isLogin && !isRecovery

  return NextAuth( req , res, {
    adapter: PrismaAdapter(basePrisma),
    providers: [
      Google({
        id: "google",
        clientId: process.env.GOOGLE_ID!,
        clientSecret: process.env.GOOGLE_SECRET!,
      }),
      Github({
        clientId: process.env.GITHUB_ID!,
        clientSecret: process.env.GITHUB_SECRET!,
      }),
      Discord({
        clientId: process.env.DISCORD_ID!,
        clientSecret: process.env.DISCORD_SECRET!,
      }),
      Credentials({
        id: "credentials",
        name: "credentials",
        credentials: {
          name: { label: 'Name', type: 'text' },
          password: { label: 'Password', type: 'password' },
        },
        async authorize(credentials) {
          try {
            if ( !credentials?.name ) throw new Error('Missing username credential')
            if ( !credentials?.password ) throw new Error('Missing password credential')
            
            const { name , password } = credentials;

            const ratelimit = await protect( req , {
              targetName: name,
              rateLimit: 'strict',
              route: 'login:regular'
            })
          
            // rate-limit prevent cyber API-abuse
            if ( ratelimit.error ) throw new Error(ratelimit.error)

            const user = await User.findUnique({
              where: { subname: LowerCase(name) }
            })

            if (!user) throw new Error("Incorrect credentials.");
            if (user.provider !== "CUSTOM") throw new Error(`User is assigned to a ${LowerCase(user.provider)} account`);

            const passCorrect = await bcrypt.compare( password , user.password);
            if (!passCorrect) throw new Error("Incorrect credentials.");

            if ( user.blurred ) {
              const data = createNotification('signin error', { date , uid: user.id , keyword: 'Sign in' })
        
              await Notification.create({ data })

              if ( user.email ) await directMail('signin:blur-failure' , { to: user.email , variables: { name , date }})
              throw new Error(' Log in attempt failed due to user settings')
            }
            
            const data = createNotification('signin success', { date , uid: user.id})

            await Notification.create({ data })

            if ( user.email ) await directMail('signin success' , { to: user.email , variables: { name , date }}) 

            return { name , id: user.id , email: user.email , image: user.icon , provider: user.provider };
          } catch {
            throw new Error('Unexpected error. Try again later')
          }
        },
      }),
    ],

    session: { strategy: "jwt" },

    callbacks: {
      async signIn({ user, account }) {

        const ratelimit = await protect( req , {
          targetName: user.name?? undefined,
          rateLimit: isSignup ? 'moderate' : 'strict',
          route: `${isRecovery ? 'recovery' : isLogin ? 'login' : 'signup'}:${account?.provider || 'oauth'}`
        })
      
        // rate-limit prevent cyber API-abuse
        if ( ratelimit.error ) throw new Error(ratelimit.error)

        if (account?.provider !== "credentials") {
          const existingUser = await User.findFirst({
            where: {  email: user.email }
          });

          if (isRecovery) {
            try {
              // Clear the recovery cookie after reading it
              const response = NextResponse.json({ success: true });
              
              response.cookies.set("recovery_mode", "", { maxAge: 0 , path: "/" });
              
              if ( !cookiename ) throw new Error('No username provided for recovery.')
                
              const client = await User.findUnique({ 
                where: { subname: LowerCase(cookiename) }
              });
              
              if (!client) throw new Error('Incorrect credentials');

              // if ( LowerCase(client.provider) !== account?.provider ) throw new Error(`${cookiename} is a custom user, use normal recovery flow.`)

              const keyCorrect = await bcrypt.compare( cookiepass , client.passkey??'' )
              
              if ( !keyCorrect ) throw new Error("Incorrect credentials!");

              const hashedPass = await bcrypt.hash( user!.email!.split("@")[0] ?? user.name , 12 );

              await User.update({
                where: {
                  subname: LowerCase(cookiename)
                },
                data: {
                  passkey: null,
                  blurred: false,
                  icon: user.image,
                  email:  user.email,
                  password: hashedPass,
                  name: user.name?? cookiename,
                  subname: LowerCase(user.name??cookiename),
                  provider: UpperCase(account?.provider) as PROVIDER,
                }
              })

              user.id = client.id;

              const uid = user.id
              const data = createHistory('recovery success', { uid , date })

              const history = await History.create({ data })
              
              const notification = createNotification('recovery success', { uid , date , id: history.id })

              await Notification.create({ data: notification })

              if ( client.email ) await directMail('recovery success' , { to: client.email , variables: { date , id: history.id }})

              // neutralize cookie credentials after auth-validation
              response.cookies.set("cookiename", "", { maxAge: 0, path: "/" })
              response.cookies.set("cookiepass", "", { maxAge: 0, path: "/" })

              return true;
            } catch {
              throw new Error('Unexpected error. Try again later')
            }
          } else if (isLogin) {
            try {
              // Clear the recovery cookie after reading it
              const response = NextResponse.json({ success: true });

              response.cookies.set("login", "", {
                maxAge: 0,
                path: "/"
              });

              if (!existingUser) throw new Error('You are not on View-en. Sign up instead')

              if (LowerCase(existingUser.provider) !== LowerCase(account?.provider)) throw new Error(
                  `This user is already registered with ${LowerCase(existingUser.provider)}. Please log in with ${LowerCase(existingUser.provider)}.`
                );

              if ( existingUser.blurred ) {
                const data = createNotification('signin error', { date , uid: user.id , keyword: 'OAuth' })
          
                await Notification.create({ data })

                if ( existingUser.email ) await directMail('signin:blur-failure' , { to: existingUser.email , variables: { date , name: existingUser.name }})
                throw new Error(' Log in attempt failed due to user settings')
              }

              user.id = existingUser.id;

              const data = createNotification('signin success', { date , uid: user.id})

              await Notification.create({ data })

              if ( existingUser.email ) await directMail('signin success' , { to: existingUser.email , variables: { name: existingUser.name , date }})
              
              return true;
            } catch {
              throw new Error('Unexpected error. Try again later')
            }
          } else {
            try {
              if ( !user.name ) throw new Error('Could not retrieve user name. Try again later.')

              const nameExists = await User.findUnique({
                where: { subname: LowerCase(user.name?? '') }
              })

              if ( existingUser || nameExists ) throw new Error(`${user?.name} is registered with View-en. Sign in instead.`)

              const hashedPass = await bcrypt.hash( user!.email!.split("@")[0] ?? user.name , 12 );


              const newUser = await User.create({
                data: {
                  inMist: isOrg,
                  name: user.name,
                  icon: user.image,
                  email: user.email,
                  password: hashedPass,
                  subname: LowerCase(user.name),
                  type: isOrg ? "ORG" : "REGULAR",
                  provider: UpperCase(account?.provider) as PROVIDER,
                }
              })

              user.id = newUser.id;

              const uid = user.id; const date = newDate()

              const data = createHistory('signup', { uid, date })

              const history = await History.create({ data })

              const notification = createNotification('signup', { uid , name: user.name , id: history.id })

              await Notification.create({ data: notification })

              if ( newUser.email ) await directMail('signup' , { to: newUser.email , variables: { date , name: newUser.name }})
            } catch {
              throw new Error('Unexpected error. Try again later')
            }
          }
        }
        // neutralize isOrg cookie after auth-validation
        const response = NextResponse.json({ success: true });
        response.cookies.set("isOrg", "", { maxAge: 0, path: "/" })
        
        return true;
      },

      async jwt({ token, account, user }) {
        if (user) {
          const dbUser = await User.findUnique({ where: { id: user.id } })
          token.id = user.id;
          token.email = user.email;
          token.icon = dbUser?.icon ?? user.image;
          token.provider =
            !account || account?.provider === "credentials"
              ? "CUSTOM"
              : UpperCase(account?.provider);
        }
        return token;
      },

      async session({ session, token }) {

        if (!session.user) session.user = {} as Client & { id: string };

        session.user.id = token.id;
        session.user.icon = token.icon;
        session.user.email = token.email;
        session.user.provider = token.provider;

        return session;
      },
    },

    pages: {
      error: "/signin",
    },
  })
}

export { authHandler as GET, authHandler as POST };