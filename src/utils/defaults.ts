import sendMail, { ContentBlock , Footer } from "./mailr"
import { NOTIFICATIONCLASS , NOTIFICATIONTYPE, STATUS } from "../../generated/prisma"

type historyKeys = 'profile update' | 'blur success' | 'recovery success' | 'signup'
type notificationKeys = historyKeys | 'signin error' | 'recovery failure' | 'contact success' | 'signin success' | 'otp success'
type mailKeys = 'email-passkey update' | 'email-passkey update failure' | 'signin:blur-failure' | 'blur success' | 'signup' | 'recovery success' | 'profile update' | 'blur failure' | 'signin success' | 'recovery failure' | 'otp'


type MailVariables = {
  id?: string
  url?: string
  name?: string
  date?: string
  keyword?: string
}

type HistoryVariables = {
  uid?: string
  pid?: string
  name?: string
  date?: string
  keyword?: string
}

type NotificationVariables = {
  id?: string
  uid: string
  name?: string
  date?: string
  keyword?: string
  type?: NOTIFICATIONTYPE
  class?: NOTIFICATIONCLASS
}

type Activity = {
  type: string
  class: string
  status: STATUS
  subject: string
  content: string
  userId?: string
  projectId?: string
}

type Notification = {
  link?: string
  userId: string
  content: string[]
  type: NOTIFICATIONTYPE
  class: NOTIFICATIONCLASS
}

type notificationObject = {
  key: notificationKeys
  notification: Notification
}

type historyObject = {
  key: historyKeys
  history: Activity
}

type mailObject = {
 key: mailKeys
 subject: string
 blocks: ContentBlock[]
}

type mailOptions = {
 to: string
 footer?: Footer
 variables: MailVariables
}

const defaultHistories: historyObject[] = [
  {
    key: 'profile update',
    history: {
      type: "PROFILE",
      class: "UPDATE",
      userId: '<<uid>>',
      status: 'SUCCESS',
      subject: 'Successful profile update',
      content: '<<keyword>> changed successfully at <<date>>.'
    }
  },
  {
    key: 'blur success',
    history: {
      class: "BLOCK",
      type: "PROFILE",
      userId: '<<uid>>',
      status: 'SUCCESS',
      subject: 'Successful profile bluring',
      content: '<<name>> blured successfully at <<date>>.'
    }
  },
  {
    key: 'signup',
    history: {
      class: "SIGNUP",
      type: "PROFILE",
      userId: '<<uid>>',
      status: 'SUCCESS',
      subject: 'Successful sign up',
      content: 'Successful sign up to View-en at <<date>>.'
    }
  },
  {
    key: 'recovery success',
    history: {
      type: "PROFILE",
      class: "RECOVERY",
      userId: '<<uid>>',
      status: 'SUCCESS',
      subject: 'Successful account recovery',
      content: 'Account was recovered and password was changed successfully at <<date>>.'
    }
  },
]

const defaultNotifications: notificationObject[] = [
  {
    key: 'signin success',
    notification: {
      type: "LOGIN",
      userId: '<<uid>>',
      class: "REQUEST",
      content: [`Successful log in to your account at <<date>>`]
    }
  },
  {
    key: 'signin error',
    notification: {
      type: "LOGIN",
      userId: '<<uid>>',
      class: "REQUEST",
      content: [`<<keyword>> failure. Could not log into account at <<date>> due to user settings.`],
    }
  },
  {
    key: 'signup',
    notification: {
      type: 'PROFILE',
      class: 'SIGNUP',
      userId: '<<uid>>',
      link: '/activity/<<id>>',
      content: [
        `Welcome onboard, <<name>>.`,
        'Secure your account by adding your email and passkey.',
        'Start up your experience by creating your first leaf or branching in existing leafs. Learn more about profile settings and control from our help  pages'
      ]
    }
  },
  {
    key: 'profile update',
    notification: {
      type: 'PROFILE',
      class: 'UPDATE',
      userId: '<<uid>>',
      link: `/activity/<<id>>`,
      content: [
        'Successful profile update.',
        `Your <<keyword>>was changed successfully at <<date>>.`,
      ]
    }
  },
  {
    key: 'blur success',
    notification: {
      class: 'BLOCK',
      type: 'PROFILE',
      userId: '<<uid>>',
      link: `/activity/<<id>>`,
      content: [
        `You successfully blured your account at <<date>>.`,
        'Recover your account to regain access and continue with View-en.'
      ]
    }
  },
  {
    key: 'otp success',
    notification: {
      type: "PROFILE",
      userId: '<<uid>>',
      class: "RECOVERY",
      content: [
        `A <<keyword>> OTP was requested at <<date>>.`
      ],
    }
  },
  {
    key: 'recovery failure',
    notification: {
      type: "PROFILE",
      userId: '<<uid>>',
      class: "RECOVERY",
      content: [`Account recovery for failed at <<date>>.`],
    }
  },
  {
    key: 'recovery success',
    notification: {
      type: "PROFILE",
      userId: '<<uid>>',
      class: "RECOVERY",
      link: `/activity/<<id>>`,
      content: [
        'Your account has been recovered.',
        `Your credentials have been reset successful at <<date>>.`,
        'Please visit yout profile page to view recent changes to your credentials.'
      ]
    }
  },
  {
    key: 'contact success',
    notification: {
      type: "CONTACT",
      userId: '<<uid>>',
      class: "RESPONSE",
      content: [
        `View-en received your <<keyword>> on <<date>>.`,
        'Check up later for a reply on your email or via notifications. Thank you.'
      ]
    }
  },
]

export const defaultMails: mailObject[] = [
  {
    key: "profile update",
    subject: "Successful profile update",
    blocks: [
      { type: 'text' , content: 'Hi <<name>> , your <<keyword>> was updated at <<date>>' },
      { type: 'text' , content: 'If this was not you, kindly <a href="<<url>>/signin">log in</a> to your account and blur your account to prevent further hijacking.' },
      { type: 'alert' ,  variant: 'info' , content: 'Please note that bluring will temporarily suspend your account until recovery.' },
      { type: "text" , content: 'Check out the copy of this action stored in <a href="<<url>>/history/<<id>>">your history</a>' },
      { type: 'button' , label: 'Sign in' , href: '<<url>>/signin'},
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "email-passkey update",
    subject: "Successful profile update",
    blocks: [
      { type: 'text' , content: 'Hi <<name>> , a passkey and email change was made to your account at <<date>>' },
      { type: 'text' , content: 'If this was not you, kindly <a href="<<url>>/signin">log in</a> to your account and blur your account to prevent further hijacking.' },
      { type: 'alert' ,  variant: 'info' , content: 'Please note that bluring will temporarily suspend your account until recovery.' },
      { type: "text" , content: 'Check out the copy of this action stored in <a href="<<url>>/history/<<id>>">your history</a>' },
      { type: 'button' , label: 'Sign in' , href: '<<url>>/signin'},
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "email-passkey update failure",
    subject: "Unsuccessful profile update attempt",
    blocks: [
      { type: 'text' , content: 'Hi <<name>> , an attempt to change your email or passkey was detected at <<date>>' },
      { type: 'text' , content: 'If this was not you, kindly <a href="<<url>>/signin">log in</a> to your account and ensure you secure your log in credentials.' },
      { type: "text" , content: 'For more support on how to secure your acount , please visit <a href="<<url>>/help/security">security guide</a>.' },
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "blur success",
    subject: "Successful bluring",
    blocks: [
      { type: 'text' , content: 'Hi <<name>>.' },
      { type: 'text' , content: 'Your account was blured successfully at <<date>>' },
      { type: 'text' , content: 'If this was not you, kindly <a href="<<url>>/recovery">recover</a> your account immediately.' },
      { type: "text" , content: 'A copy of this action stored in <a href="<<url>>/history/<<id>>">your history</a>' },
      { type: "text" , content: 'For more support on account security , please visit <a href="<<url>>/help/security">security guide</a>.' },
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "blur failure",
    subject: "Unsuccessful blur attempt",
    blocks: [
      { type: 'text' , content: 'Hi <<name>>.' },
      { type: 'text' , content: 'Your account bluring attempt at <<date>> was unsuccessful.' },
      { type: 'text' , content: 'If this was not you, kindly ignore and ensure you secure log in credentials immediately.' },
      { type: "text" , content: 'For more support on account security , please visit <a href="<<url>>/help/security">security guide</a>.' },
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "signin:blur-failure",
    subject: "Log in failure",
    blocks: [
      { type: 'text' , content: 'Hi <<name>>.' },
      { type: 'text' , content: 'An unsuccessful log in attmept was detected at <<date>>.' },
      { type: 'text' , content: 'Your account could not be logged into because your account is blured.' },
      { type: 'text' , content: 'If you need to regain account access, kindly visit <a href="<<url>>/recovery"> our recovery page</a>.' },
      { type: "text" , content: 'If this was not you, kindly ignore this message. For more support on account security , please visit <a href="<<url>>/help/security">security guide</a>.' },
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "signin success",
    subject: "Succesful log in",
    blocks: [
      { type: 'text' , content: 'Hi <<name>>.' },
      { type: 'text' , content: 'Your account was logged into at <<date>>.' },
      { type: 'text' , content: 'If this was not you, <a href="<<url>>/signin">log into </a> your account, change log-in details or request logout immediately.' },
      { type: "text" , content: 'For more support on account security , please visit <a href="<<url>>/help/security">security guide</a>.' },
      { type: "space" , size: "sm" }
    ]
  },
  {
    key: "signup",
    subject: "Succesful sign up to View-en",
    blocks: [
      { type: 'heading' , content: 'Welcome onboard, <<name>>. <img src="<<url>>/logo-short.png" alt="logo" width="20" style="display:inline;vertical-align:middle;" /> ' },
      { type: 'text' , content: 'You signed up to View-en at <<date>>.' },
      { type: 'text' , content: "We're glad to have you on View-en. Your account is ready and your first leaf is waiting to be built." },
      { type: 'text' , content: "Start-up your view-en experience." },
      { type: 'list' , items: [
        '<a href="<<url>>/profile">Edit Profile </a>',
        '<a href="<<url>>/help/account">Account Guide </a>',
        '<a href="<<url>>/plans">Check out View-en plans </a>',
        '<a href="<<url>>/leafs/new">Create your first leaf </a>',
        '<a href="<<url>>/plans">Mobilize Glass </a>',
        '<a href="<<url>>/community">Invite collaborators to your leaf </a>',
        '<a href="<<url>>/glass">Start Glass for real-time Co-editting </a>'
      ]},
      { type: "space" , size: "sm" },
      { type: "button" , label: "Dashboard " , href: '<<url>>/dashboard' },
    ]
  },
  {
    key: 'recovery failure',
    subject: 'Unsuccessful recovery attempt',
    blocks: [
      { type: 'text' , content: 'Password recovery attempt failed at <<date>>' },
      { type: 'text' , content: 'If this was not you kindly ignore or <a href="<<url>>/recovery"> recover </a> your account.' },
    ]
  },
  {
    key: 'recovery success',
    subject: 'Successful account recovery',
    blocks: [
      { type: 'text' , content: 'Your account has been recovered! Password and email was reset successfully at <<date>>' },
      { type: 'text' , content: 'A copy of this action stored in <a href="<<url>>/history/<<id>>">your history</a>' },
    ]
  },
]

export const directMail = async ( key: mailKeys , options: mailOptions ) => {
  const mail = defaultMails.find( n => n.key === key )

  if ( !mail ) return
  const { blocks , subject } = mail
  const { to , footer , variables } = options

  await sendMail({ to , subject , blocks , footer , variables })
}

export const createHistory = ( key: historyKeys , variables: HistoryVariables ) => {
  const target = defaultHistories.find( n => n.key === key )

  if ( !target ) throw new Error()
  const { type , class: classes , status , subject , content } = target.history

  const data = {
    type,
    status,
    subject,
    class: classes,
    userId: variables.uid,
    content: content.replaceAll('<<date>>', variables.date?? '').replaceAll('<<name>>', variables.name?? '').replaceAll('<<keyword>>', variables.keyword?? ''),
  }

  return data 
}

export const createNotification = ( key: notificationKeys , variables: NotificationVariables ) => {
  const target = defaultNotifications.find( n => n.key === key )

  if ( !target ) throw new Error()
  const { type , class: classes , link , content } = target.notification

  const data = {
    userId: variables.uid,
    type: variables.type?? type,
    class: variables.class?? classes,
    link: link?.replaceAll('<<id>>', variables.id ?? ''),
    content: content.map( ctx => ctx.replaceAll('<<date>>', variables.date?? '').replaceAll('<<name>>', variables.name?? '').replaceAll('<<keyword>>', variables.keyword?? ''))
  }

  return data 
}