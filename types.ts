
type CodeType = "FILE" | "FOLDER"
type MIRROR = "ALL" | "NONE" | "USERS"
type Types = "ORG" | "OWNER" | "REGULAR"
type NOTIFICATIONTYPE= "LOGIN" | "PROFILE"
type STATUS = "FAILED" | "SUCCESS" | "PENDING"
type Provider = "GOOGLE" | "CUSTOM" | "DISCORD"
type CONTENT = "IMG" | "TEXT" | "VIDEO" | "AUDIO"
type Role = "BASIC" | "OWNER" | "EDITOR" | "CONTRIBUTOR"
type NOTIFICATIONCLASS= "SIGNUP" | "REQUEST" | "RECOVERY"
type CONTACT = "REPORT" | "MESSAGE" | "ENQUIRY" | "FEEDBACK"
type SandboxStatus = "QUEUED" | "ACTIVE" | "FAILED" | "COMPLETED"
type SubscriptionTags = "PRO" | "MAX" | "BASIC" | "STANDARD" | "DEVELOPMENT"
type CodeLanguage = "JS" | "TS" | "PY" | "ENV" | "CPP" | "CSS" | "JAVA" | "HTML" | "JSON" | "OTHER" | "MARKDOWN"


export type User = {
  type: Types
  name: string
  blurred: boolean
  visible: boolean
  createdAt?: Date
  updatedAt?: Date
  subname?: string
  provider: Provider
  id?: string | null
  icon?: string | null
  email?: string | null
  
  // ORGANIZATION-SPECIFIC PROPERTIES
  
  streak?: number
  expiry?: string
  inMist?: boolean
  tag?: SubscriptionTags | "NONE"
}

export type Project = {
  id: string
  icon?: string
  views: number
  ownerType: Types
  visible: boolean
  updatedAt?: Date
  createdAt?: Date
  viewKey: ViewKey[]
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

export type Payment = {
  id?: string
  amount: number
  status: STATUS
  userId?: string
  currency: string
  payerId?: string
  createdAt?: Date
  updatedAt?: Date
  projectId?: string
}

export type Logs = {
  id?: string
  content: string
  projectId: string
  updatedAt?: Date
  createdAt?: Date
}

export type FAQ = {
  id?: string
  answer?: string
  question: string
  updatedAt?: Date
  createdAt?: Date
  category: string[]
}

export type ViewKey = {
  id?: string
  key: string
  projectId: string
  createdAt?: Date
}

export type orgMember = {
  role: Role
  name: string
  orgId: string
  userId: string
  joinedAt?: Date
}

export type projectMember = {
  role: Role
  name: string
  userId: string
  joinedAt?: Date
  projectId: string
}

export type chatMember = {
  role: Role
  name: string
  chatId: string
  userId: string
  joinedAt?: Date
}

export type Chats = {
  id: string
  name: string
  ownerId: string
  targetId: string
  updatedAt?: Date
  createdAt?: Date
}

export type Message = {
  id : string
  type: CONTENT
  chatId: string
  senderId: string
  content: string
  updatedAt?: Date
  createdAt?: Date
  readBy: chatMember[]
}

export type Contacts = {
  id: string
  name: string
  type: CONTACT
  email?: string
  replies: number
  content: string
  senderId?: string
  updatedAt?: Date
  createdAt?: Date
}

export type Notification = {
  id: string    
  read: boolean
  link?: string
  userId: string
  content: string
  updatedAt?: Date
  createdAt?: Date
  type: NOTIFICATIONTYPE
  class: NOTIFICATIONCLASS
}

export type OTP = {
  id: string
  code: string
  type: string
  expired: boolean
  targetId: string
  validity: number
  updatedAt?: Date
  createdAt?: Date
}

export type Activity = {
  id: string
  type: string
  class: string
  status: STATUS
  subject: string
  content: string
  userId?: string
  projectId?: string
  updatedAt?: Date
  createdAt?: Date
}

export type OrgSubscriptions = {
  id: string
  price: number
  editors: number//maximum number of editors ( admins for the projects )
  discount: number
  maxMembers: number //maximum number of members
  maxViewKeys?: number
  tag: SubscriptionTags // subscription name
}

export type ProjectSubscriptions = {
  id: string
  price: number
  editors: number //maximum number of editors
  discount: number
  maxMembers: number //maximum number of members
  maxViewKeys?: number
  tag: SubscriptionTags // subscription name
}

export type Sandbox = {
  id: string
  language: string
  createdAt?: Date
  expiresAt?: string
  status: SandboxStatus

  projectId: string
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

export type Help = {
  id: string
  slug: string
  title: string
  content: string
  category: string[]
  createdAt?: Date
  updatedAt?: Date
}

export type Docs = Help