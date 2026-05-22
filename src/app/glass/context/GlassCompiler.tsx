'use client'
import { UserProvider } from "./UserContext"
import { TabsProvider } from "./TabsContexts"
import { Interactions } from "./Interactions"
import { CodesProvider } from "./CodesProvider"
import { WorkSpaceProvider } from "./WorkSpaces"
import { ThemesProvider } from "./ThemeProvider"
import { LeavesProvider } from "./LeavesProvider"
import { EditorSessionProvider } from "./EditorSession"
import { Layout } from "./LayoutContext"
import { VariableContext } from "./VariableContext"
// This compiles all context from glass systems for uni-imports

export const GlassCompiler: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  return (
    <UserProvider>
      <ThemesProvider>
        <LeavesProvider>
          <WorkSpaceProvider>
            <CodesProvider>
              <EditorSessionProvider>
                <TabsProvider>
                  <Layout>
                    <VariableContext>
                      <Interactions>
                        {children}
                      </Interactions>
                    </VariableContext>
                  </Layout>
                </TabsProvider>
              </EditorSessionProvider>
            </CodesProvider>
          </WorkSpaceProvider>
        </LeavesProvider>
      </ThemesProvider>
    </UserProvider>
  )
}
