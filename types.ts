export type CODETYPE = "FILE" | "FOLDER"
export type MIRROR = "ALL" | "NONE" | "MEMBER"
export type ROLE = "OWNER" | "EDITOR" | "MEMBER"
export type USERTYPE = "ORG" | "OWNER" | "REGULAR"
export type STATUS = "FAILED" | "PENDING" | "SUCCESS"
export type CONTENT = "TEXT" | "AUDIO" | "IMAGE" | "VIDEO"
export type PROVIDER = "CUSTOM" | "GITHUB" | "GOOGLE" | "DISCORD"
export type JOBSTATUS = "FULL" | "HIRING" | "OCCUPIED" | "AVAILABLE"
export type UPDATETYPE = "LOGIN" | "CONTACT" | "PROFILE" | "TRANSFER"
export type CONTACTTYPE = "REPORT" | "MESSAGE" | "ENQUIRY" | "FEEDBACK"
export type SANDBOXSTATUS = "ACTIVE" | "FAILED" | "QUEUED" | "COMPLETE"
export type TAGS = "MAX" | "PRO" | "BASIC" | "STANDARD" | "DEVELOPMENT"
export type DAYS = "SUN" | "MON" | "TUES" | "WED" | "THURS" | "FRI" | "SAT"
export type UPDATECLASS = "BLOCK" | "SIGNUP" | "UPDATE" | "RECOVERY" | "TRANSFER"
export type EXTRACLASS = "BLOCK" | "SIGNUP" | "UPDATE" | "REQUEST" | "RECOVERY" | "RESPONSE"
export type LANGUAGES = "JS" | "MD"  | "PY"  | "TS"  | "CPP" | "CSS" | "HTML" | "JAVA" | "JSON" | "OTHER"
export type MONTHS = "JAN" | "FEB" | "MAR" | "APR" | "MAY" | "JUNE" | "JULY" | "AUG" | "SEP" | "OCT" | "NOV" | "DEC"

export type Editions = {
  op: string
  start: number
  length: number
  content: string
}

type o00 = { 'o00': number }
type o01 = { 'o01': number }
type o02 = { 'o02': number }
type o03 = { 'o03': number }
type o04 = { 'o04': number }
type o05 = { 'o05': number }
type o06 = { 'o06': number }
type o07 = { 'o07': number }
type o08 = { 'o08': number }
type o09 = { 'o09': number }
type o10 = { 'o10': number }
type o11 = { 'o11': number }
type o12 = { 'o12': number }
type o13 = { 'o13': number }
type o14 = { 'o14': number }
type o15 = { 'o15': number }
type o16 = { 'o16': number }
type o17 = { 'o17': number }
type o18 = { 'o18': number }
type o19 = { 'o19': number }
type o20 = { 'o20': number }
type o21 = { 'o21': number }
type o22 = { 'o22': number }
type o23 = { 'o23': number }
export type HOURS = (
  o00 & o01 & o02 &o03 &o04 & o05 & o06 & o07 &o08 &o09 & o10 & o11 & o12 &o13 &o14 & o15 & o16 & o17 &o18 &o19 & o20 & o21 & o22 &o23 )[]



// MODELS //
export type Faq = {
  answer?: string
  createdAt?: Date
  question: string
  category: string[]
}

export type Docs = {
  id: string
  slug: string
  title: string
  content: string
  createdAt: Date
  updatedAt?: Date
  category: string[]
}

export type Helps = Docs

export type Contacts = {
  id: string
  email?: string
  replies: number
  content: string
  createdAt: Date
  updatedAt?: Date
  type: CONTACTTYPE
  senderId?: string
}

export type Message = {
  id: string
  type: CONTENT
  chatId: string
  sender: string
  content: string
  createdAt: Date
  updatedAt?: Date
  senderId: string
  readBy: Chatmember[]
}

export type Chats = {
  name: string
  ownerId: string
  createdAt: Date
  updatedAt?: Date
  targetId: string
  messages:  Message[]
  members:   Chatmember[]
}

export type Otp = {
  code: string
  type: string
  createdAt: Date
  validity: number
  expired: boolean
  targetId: string
}

export type Logs = {
  id: string
  content: string
  createdAt: Date
  projectId: string
}

export type Viewkey = {
  id: string
  key: string
  used: number
  createdAt: Date
  projectId: string
}

export type Member = {
  role: ROLE
  name: string
  orgId: string
  userId: string
  joinedAt: Date
  objIcon?: string
  userIcon?: string
}

export type Orgmember = Member & {
  orgId: string
}

export type Chatmember = Member & {
  chatId: string
}

export type Projectmember = Member & {
  projectId: string
}

export type Collaborators = {
  name: string
  orgId: string
  userId: string
  projectId: string
}

export type Subscriptions = {
  tag: TAGS // subscription nam
  id: string
  price: number
  editors: number //maximum number of editor
  discount: number
  maxMembers: number //maximum number of member
  maxViewKeys?: number
  keyRequired?:boolean
}

export type Payments = {
  id: string
  amount: number
  status: STATUS
  userId: string
  createdAt: Date
  payerId: string
  currency: string
  updatedAt?: Date
  projectId: string
}

export type Activity = {
  id: string
  status: STATUS
  userId: string
  subject: string
  content: string
  createdAt: Date
  updatedAt?: Date
  type: UPDATETYPE
  class: UPDATECLASS
  projectId: string
}

export type Notification = {
  id: string
  read: boolean
  link?: string
  userId: string
  createdAt: Date
  updatedAt?: Date
  type: UPDATETYPE
  class: EXTRACLASS
  content: string[]
}

export type Sandbox = {
  id: string
  createdAt: Date
  expiresAt?: Date
  projectId: string
  language: LANGUAGES[]
  status: SANDBOXSTATUS
}

export type Code = {
  id: string
  name: string // index.js, app.tsx, src
  type: CODETYPE
  createdAt: Date
  updatedAt?: Date
  content?: string // ONLY for FILE
  parentId?: string
  projectId: string
  parentName?: string
  language?: LANGUAGES // ONLY for FILE
}

export type Publishcodes = {
  id: string
  name: string // index.js, app.tsx, src
  type: CODETYPE
  fileId: string
  version: number
  createdAt: Date
  parentId: string
  content?: string // ONLY for FILE
  publishId: string
  language?: LANGUAGES // ONLY for FILE
}

export type Activitytimeline = {
  day: DAYS
  id: string
  hours: HOURS
  year: number
  month: MONTHS
  orgId?: string // non-existent -- provided to reduce type check errors
  userId: string
  projectId: string
  totalMinutes: number
}

export type Projecttimeline = {
  id: string
  hash: string
  endedAt: Date
  orgId?: string
  fileId: string
  userId: string
  changes: number
  version: number
  startedAt: Date
  duration: number
  projectId: string
  edition: Editions
}

export type Publish = {
  id: string
  userId: string
  version: number
  changes: number
  message: string
  ownerId: string
  createdAt: Date
  projectId: string
  files: Publishcodes[]
}

export type Project = {
  icon: string
  name: string
  views: number
  subname: string
  visible: boolean
  ownerType: USERTYPE

  id: string
  media: string[]
  ownerId: string
  createdAt: Date
  updatedAt?: Date
  subscriptionsId: string
  
  lastRun: Date
  about: string
  concept: string
  allowMirror: MIRROR
  
  tag: TAGS
  inMist:boolean
  expiry?: Date // subscription end dat
  streak?: number // consistent subscription
}

export type User = {
  name: string
  about?: string
  media: string[]
  subname: string
  createdAt?: Date
  updatedAt?: Date
  id: string | null
  status?: JOBSTATUS
  icon?: string | null
  email?: string | null

  type: USERTYPE // determines if a user is an org or normal use
  visible: boolean // for others to see user overvie
  blurred?: boolean // for account suspension triggered by user or admi
  provider: PROVIDER
  
  tag?: TAGS
  expiry?: Date // subscription end date
  streak?: number // consistent subscription streak
  inMist?: boolean // determines when an org can no longer utilize project due to lack of subscription payments
}
