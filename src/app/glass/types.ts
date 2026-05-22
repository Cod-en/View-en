
export type CodeType = "FILE" | "FOLDER"
export type MIRROR = "ALL" | "NONE" | "USERS"
export type Types = "ORG" | "OWNER" | "REGULAR"
export type Provider = "GOOGLE" | "CUSTOM" | "DISCORD"
export type SubscriptionTags = "PRO" | "MAX" | "BASIC" | "STANDARD" | "DEVELOPMENT"
export type TabType = "DOC" | "IMG" | "AUDIO" | "VIDEO" | "FILE" | "WELCOME" | "ACCOUNT" | "SETTINGS"
export type CodeLanguage = "JS" | "TS" | "PY" | "ENV" | "CPP" | "CSS" | "JAVA" | "HTML" | "JSON" | "OTHER" | "MARKDOWN"

export type TimelineEvent =
  | { type: "FILE_SAVE"; fileId: string; ts: number }
  | { type: "TAB_OPEN"; fileId: string; ts: number }
  | { type: "WORKSPACE_OPEN"; workspaceId: string; ts: number }

export type EditorSnapshot = {
  ts: number;
  content: string;
};

export type EditorSession = {
  fileId: string;
  history: EditorSnapshot[];
  cursor?: { line: number; column: number };
  pointer: number; // current history index
};

export type EditorTab = {
  id: string;
  title: string;
  type: TabType;

  // FILE-only
  fileId?: string;
  language?: CodeLanguage;

  // UX
  pinned?: boolean;
  isDirty?: boolean;

  // ordering
  createdAt: number;
};

export type Workspace = {
  id: string
  title: string
  tabs: EditorTab[]
  projectId: string
  activeTab?: string
  lastOpened: number
  recents: string[]
}

export type Code = {
  id: string
  name: string // index.js, app.tsx, src
  path: string
  type: CodeType
  content?: string // ONLY for FILE
  language?: CodeLanguage // ONLY for FILE

  parentId?: string
  projectId: string
  createdAt?: Date
  updatedAt?: Date
}

export type Leaf = {
  id: string
  icon?: string
  views: number
  ownerType: Types
  visible: boolean
  updatedAt?: Date
  createdAt?: Date
  keyRequired: boolean
  subscriptionsId?: string

  /**
   * PROJECT-DETAILS
   */
  about?: string
  concept?: string
  allowMirror: MIRROR
  lastRun?: string

  /**
   * REGULAR-USER-OWNER-SPECIFIC PROPERTIES
   */

  inMist?: boolean
  tag?: SubscriptionTags | "FREE"
  expiry?: string // subscription end date
  streak?: number // consistent subscription
}

export type User = {
  type: Types
  name?: string
  blurred: boolean
  visible: boolean
  id?: string | null
  createdAt?: Date
  updatedAt?: Date
  provider: Provider
  icon?: string | null
  email?: string | null
  
  // ORGANIZATION-SPECIFIC PROPERTIES
  
  streak?: number
  expiry?: string
  inMist?: boolean
  tag?: SubscriptionTags | "NONE"
}
