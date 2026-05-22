import bcrypt from "bcrypt"
import NextAuth from "next-auth"
import sendMail from "@/utils/mailer"
import { cookies } from "next/headers"
import { protect } from "@/utils/security"
import { NextResponse } from "next/server"
import { User as UserType } from "@/../types"
import Github from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import Discord from "next-auth/providers/discord"
import { NextApiRequest, NextApiResponse } from "next"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import { newDate , UpperCase , LowerCase } from "@/utils/functions"
import { basePrisma , User , History , Notification } from "@/../prisma/models"
import { Provider } from "../../../../../generated/prisma"


const authHandler = async ( req: NextApiRequest , res: NextApiResponse ) => {

  const cookie = await cookies()
  // Check OAuth users current credentials for recovery
  const cookiename = cookie.get("cookiename")?.value
  const cookiepass = cookie.get("cookiepass")?.value || ''

  // Check for recovery or login mode ad organizaton-choice cookie
  const isOrg = cookie.get("isorg")?.value === 'true';
  const isLogin = cookie.get("login")?.value === 'true';
  const isRecovery = cookie.get("recovery_mode")?.value === 'true';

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
            where: { name }
          })

          if (!user) throw new Error("Incorrect credentials.");
          if (user.provider !== "CUSTOM") throw new Error(`User is assigned to a ${LowerCase(user.provider)} account`);

          const passCorrect = await bcrypt.compare( password , user.password);
          if (!passCorrect) throw new Error("Incorrect credentials.");

          if ( user.blurred ) {
            await Notification.create({
              data: {
                type: "LOGIN",
                userId: user.id,
                class: "REQUEST",
                content: `OAuth failure. Could not log into account at ${newDate()} due to user settings.`,
              }
            });

            if ( user.email ) await sendMail({
              to: user.email ,
              text: `Log in failure for ${user.name}`,
              subject : `Log in failure  in for ${user.name}`,
              link: {cap: 'If you need to regain account access, kindly visit our', address: `/recovery`, title: 'recovery page'},
              messages: [
                `Account for ${user.email} could not be logged into because user has requested logout.`
              ],
            })
            throw new Error(' Log in attempt failed due to user settings')
          }
          
          await Notification.create({
            data: {
              type: "LOGIN",
              userId: user.id,
              class: "REQUEST",
              content: [`Successful log in to your account at ${newDate()}`],
            }
          });

          if ( user.email ) await sendMail({
            link: null,
            to: user.email,
            text: `Successful log in for ${user.name}` ,
            subject : `Successful log in for ${user.name}`,
            messages: [
              `Account was logged into at ${newDate()}.`,
              'If this was not you, log into your account and change log-in details and request logout immediately'
            ],
          })

          return {
            name,
            id: user.id,
            email: user.email,
            provider: user.provider,
          };
        },
      }),
    ],

    session: { strategy: "jwt" },

    callbacks: {
      async signIn({ user, account }) {
        const ratelimit = await protect( req , {
          rateLimit: 'strict',
          targetName: user.name?? undefined,
          route: `${isRecovery ? 'recovery' : isLogin ? 'login' : 'signup'}:${account?.provider || 'oauth'}`
        })
      
        // rate-limit prevent cyber API-abuse
        if ( ratelimit.error ) throw new Error(ratelimit.error)

        if (account?.provider !== "credentials") {
          const existingUser = await User.findFirst({
            where: {
              email: user.email
            }
          });

          if (isRecovery) {
            // Clear the recovery cookie after reading it
            const response = NextResponse.json({ success: true });
            
            response.cookies.set("recovery_mode", "", {
              maxAge: 0,
              path: "/"
            });
            
            if ( !cookiename ) throw new Error('No username provided for recovery.')
              
            const client = await User.findUnique({ 
              where: {
                name: cookiename
              }
            });
            
            if (!client) throw new Error(`Incorrect username: "${cookiename}"`);

            // if ( LowerCase(client.provider) !== account?.provider ) throw new Error(`${cookiename} is a custom user, use normal recovery flow.`)

            const keyCorrect = await bcrypt.compare( cookiepass , client.passkey )
            
            if ( !keyCorrect ) throw new Error("Incorrect passkey!");

            const hashedPass = await bcrypt.hash(
              user!.email!.split("@")[0],
              10
            );

            await User.update({
              where: {
                name: cookiename
              },
              data: {
                passkey: null,
                blurred: false,
                icon: user.image,
                email:  user.email,
                password: hashedPass,
                name: user.name || cookiename,
                provider: UpperCase(account?.provider) as Provider,
              }
            })

            user.id = client.id;

            const history = await History.create({
              data: {
                type: "PROFILE",
                userId: client.id,
                class: "RECOVERY",
                status: "SUCCESS",
                subject: "Successful account recovery",
                content: `Account was recovered and password was changed successfully at ${newDate()}.`,
              }
            });

            await Notification.create({
              data: {
                type: "PROFILE",
                userId: client.id,
                class: "RECOVERY",
                link: `/activity/${history.id}`,
                content: [
                  'Your account has been recovered.',
                  `Your credentials have been reset successful at ${newDate()}.`,
                  'Please visit yout profile page to view recent changes to your credentials.'
                ],
              }
            });

            if ( client.email ) await sendMail({
                to: client.email,
                text: "Successful account recovery",
                subject: "Successful account recovery",
                messages: [
                  `Account was recovered and password was changed successfully at ${newDate()}.`
                ],
                link: {cap: 'For more information, view ', address: `/activity/${history.id}`, title: 'recovery history'}
              }
            );

            // neutralize cookie credentials after auth-validation
            response.cookies.set("cookiename", "", { maxAge: 0, path: "/" })
            response.cookies.set("cookiepass", "", { maxAge: 0, path: "/" })

            return true;
          } else if (isLogin) {
            // Clear the recovery cookie after reading it
            const response = NextResponse.json({ success: true });

            response.cookies.set("login", "", {
              maxAge: 0,
              path: "/"
            });

            if (!existingUser) throw new Error(`${user?.email} is not registered with View-en. Sign up instead`)

            if (LowerCase(existingUser.provider) !== LowerCase(account?.provider)) throw new Error(
                `This user is already registered with ${LowerCase(existingUser.provider)}. Please log in with ${LowerCase(existingUser.provider)}.`
              );

            if ( existingUser.blurred ) {
              await Notification.create({
                data: {
                  type: "LOGIN",
                  class: "REQUEST",
                  userId: existingUser.id,
                  content: [`OAuth failure. Could not log into account at ${newDate()} due to user settings.`],
                }
              });

              if ( existingUser.email ) await sendMail({
                to: existingUser.email ,
                text: `Log in failure for ${existingUser.name}`,
                subject : `Log in failure  in for ${existingUser.name}`,
                link: {cap: 'If you need to regain account access, kindly visit our', address: `/recovery`, title: 'recovery page'},
                messages: [
                  `Account for ${existingUser.email} could not be logged into because user has requested logout.`
                ],
              })
              throw new Error(' Log in attempt failed due to user settings')
            }

            user.id = existingUser.id;

            await Notification.create({
              data: {
                type: "LOGIN",
                class: "REQUEST",
                userId: existingUser.id,
                content: [`Successful Log in for ${existingUser.name} at ${newDate()}`],
              }
            });

            if ( existingUser.email ) await sendMail({
              link: null,
              to: existingUser.email,
              text: `Successful log in for ${existingUser.name}`,
              subject: `Successful log in for ${existingUser.name}`,
              messages: [
                `Account was logged into at ${newDate()}.`,
                'If this was not you, log into your account and change log-in details and request logout immediately'
              ],
            });
            
            return true;
          } else {
            const nameExists = await User.findUnique({
              where: { name: user.name || '' }
            })

            if ( existingUser || nameExists ) throw new Error(`${user?.name} is registered with View-en. Sign in instead.`)

            const hashedPass = await bcrypt.hash(
              user!.email!.split("@")[0],
              10
            );

            if ( !user.name ) throw new Error('Could not retrieve user name. Try again later.')

            const newUser = await User.create({
              data: {
                inMist: isOrg,
                name: user.name,
                icon: user.image,
                email: user.email,
                password: hashedPass,
                type: isOrg ? "ORG" : "REGULAR",
                provider: UpperCase(account?.provider) as Provider,
              }
            });

            user.id = newUser.id;

            const history = await History.create({
              data: {
                type: "PROFILE",
                class: "SIGNUP",
                status: "SUCCESS",
                userId: newUser.id,
                subject: "Successful sign up",
                content: `Successful sign up to View-en at ${newDate()}.`,
              }
            });

            await Notification.create({
              data: {
                type: "PROFILE",
                class: "SIGNUP",
                userId: newUser.id,
                link: `/activity/${history.id}`,
                content:[
                  `Welcome onbaord, ${user.name}.`,
                  'Secure your account by adding your email and passkey.',
                  'Start up your experience by creating your firt leaf or branching in existing leafs. Learn more about profile settings and control from our help  pages'
                ]
              }
            });

            if ( newUser.email ) await sendMail({
              to: newUser.email,
              text: `Successful sign up to View-en`,
              subject: `Successful sign up for ${newUser.name}`,
              messages: [
                "Welcome to View-en!",
                `You signed up to View-en at ${newDate()}.`,
                `Next up? Create Project\n Visi help pages\n Read Coden Docs!`
              ],
              link: {cap: 'For more information, view ', address: `/activity/${history.id}`, title: 'sign up history'}
            });
          }
          // neutralize isOrg cookie after auth-validation
          const response = NextResponse.json({ success: true });
          response.cookies.set("isOrg", "", { maxAge: 0, path: "/" })
        }
        
        return true;
      },

      async jwt({ token, account, user }) {
        if (user) {
          token.id = user.id;
          token.icon = user.image;
          token.email = user.email;
          token.provider =
            !account || account?.provider === "credentials"
              ? "CUSTOM"
              : UpperCase(account?.provider);
        }
        return token;
      },

      async session({ session, token }) {

        if (!session.user) session.user = {} as UserType & { id: string };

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