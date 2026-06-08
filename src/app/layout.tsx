import './nav.css';
import "./globals.css";
import type { Metadata } from "next";
import { Outfit , Poppins } from "next/font/google";
import { FAQProvider } from "../context/FAQContext";
import { HelpProvider } from "@/context/HelpContext";
import { DocsProvider } from "@/context/DocsContext";
import { UserProvider } from "@/context/UserProvider";
import { ThemeProvider } from "@/context/ThemeContext";
import { RouteProvider } from "@/context/RouteProvider";
import { SocketProvider } from "@/context/SocketContext";
import { SessionProvider } from "@/context/SessionContext";
import { VariableProvider } from "@/context/VariableContext";
import { InteractionProvider } from "@/context/Interactions";
import { CommunityProvider } from '@/context/CommunityContext';

const poppins = Poppins({
  subsets: ["latin"],
  weight: [ "100" , "300" , "400" , "600" , "700" , "900" ]
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: [ "100" , "300" , "400" , "600" , "700" , "900" ]
})

export const metadata: Metadata = {
  title: "View-en | Developers' solutions community",
  description: "Create and connect to your developer community in seconds. Read, write and view leaves from your code branch... Together is better!",
};

export default function RootLayout({ children }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.className} ${poppins.className} antialiased`}
      >
        <SessionProvider>
          <UserProvider>
            <SocketProvider>
              <DocsProvider>
                <HelpProvider>
                  <FAQProvider>
                    <ThemeProvider>
                      <VariableProvider>
                        <InteractionProvider>
                          <RouteProvider>
                            <CommunityProvider>
                              {children}
                            </CommunityProvider>
                          </RouteProvider>
                        </InteractionProvider>
                      </VariableProvider>
                    </ThemeProvider>
                  </FAQProvider>
                </HelpProvider>
              </DocsProvider>
            </SocketProvider>
          </UserProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
