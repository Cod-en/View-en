"use client"
import { Faq as faqs } from "../../types"
import { useContext, createContext, useState, useEffect, SetStateAction } from "react"

interface FAQ {
  faqs: faqs[]
  error: string
  loading: boolean
  fallback: string[]
  planQuestions: faqs[]
  setRetry: React.Dispatch<SetStateAction<boolean>>
}

const FAQ = createContext<FAQ | undefined>(undefined)

export const FAQProvider = ({ children }: { children: React.ReactNode }) => {
  const fallback = ['co-editting', 'variations', 'glass', 'modules', 'learning', 'previewer', 'shortcuts', 'flags', 'terminologies', 'air', 'integrations']
  const planQuestions: faqs[] = [
    {
      question: 'What is the difference between Individual, Project, and Organization plans?',
      answer: 'Individual plans allow you to join and participate in projects on View-en. Project plans apply to a single project and define how many editors, members, and view keys that project can support. Organization plans extend these limits across multiple projects and members within an organization, offering higher capacity and collaboration control.',
      category: ['plans', 'leaf']
    },

    {
      question: 'Can I cancel or change plans at any time?' ,
      answer: 'Yes. View-en plans are flexible—you can upgrade, downgrade, or cancel at any time. Changes take effect based on your billing cycle and current usage.',
      category: ['plans']
    },
    
    {
      question: 'What do editors, members, and view keys mean?',
      answer: 'Editors are users who can actively modify a project settings. Members are users who can access or collaborate within a project or organization. View keys are limited access tokens that allow external users to view a project without editing permissions.',
      category: ['plans', 'leaf']
    },

    {
      question: 'How do I choose the right plan for my needs?',
      answer: 'You can choose plans based on your priorities, team size and load level. Leafs with larger tasks, members or urgency may require higher plans compared to personal, medium-sized ones. Public view limitations could also be considered in case of beta testings or showcasing portfolio.',
      category: ['plans', 'leaf']
    },

    {
      question: 'What happens when I upgrade my plan?',
      answer: 'Upgrading increases your limits instantly—more editors, more members, and more view keys. Your existing projects and data remain unchanged, but you gain access to expanded capacity immediately.',
      category: ['plans']
    },

    {
      question: 'What happens when I downgrade my plan?',
      answer: 'Downgrading reduces your limits. If your current usage exceeds the new plan limits, you may need to remove members or reduce usage before the downgrade fully applies.',
      category: ['plans']
    },

    {
      question: 'Can I switch between Project and Organization plans?',
      answer: 'No. Project plans are strictly for regular users creating projects. Organizational plans are for users registered as organizations on View-en',
      category: ['plans', 'leaf', 'profile']
    },

    {
      question: 'How often am I billed for a plan?',
      answer: 'Plans are billed on a monthly or yearly basis depending on your selected billing cycle. You can choose to enable or disable recurring billing at any time from your account or leaf settings.',
      category: ['plans', 'payments']
    },

    {
      question: 'What happens if I exceed my plan limits?',
      answer: 'If you reach your plan limits (editors, members, or view keys), you will need to upgrade your plan or reduce usage before adding more users or access.',
      category: ['plans', 'leaf']
    },

    {
      question: 'Are free plans available?',
      answer: 'Yes. BASIC project plans are available with limited capacity, allowing you to get started with small teams and minimal collaboration needs.',
      category: ['plans']
    }
  ]

  const [start, setStart] = useState(0)
  const [error, setError] = useState('')
  const [first, setFirst] = useState(true)
  const [retry, setRetry] = useState(false)
  const [loading, setLoading] = useState(false)
  const [faqs, setFAQs] = useState<faqs[]>([ ...planQuestions ])

  const getFAQs = async () => {
    setError('')
    setLoading(true)
    try {
      const attempt = await fetch('/api/faqs', {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start , stop: start + 19 })
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setError('Failed to receive response. Restore internet connection and try again.')
        setLoading(false)
        return
      }

      const faqs = await attempt.json()
      if (!attempt.ok) setError(faqs.error || "Failed to get faqs.")
      else {
        setStart( prev => prev + 20 )
        setFAQs( prev => [ ...prev , faqs.filter(( faq: faqs ) => {
          if ( !prev.find( f => f.question.trim().toLocaleLowerCase() === faq.question.trim().toLocaleLowerCase() )) return faq
        })])
      }
      setLoading(false)
    } catch {
      setLoading(false)
      setError("Unexpected error occured. Please restore internet connection and try again.")
    }
  }

  useEffect(() => {
    if (first) setFirst(false)
    else getFAQs()
  }, [ retry ])

  return (
    <FAQ.Provider value={{ faqs, error, loading, fallback, planQuestions, setRetry }}>
      {children}
    </FAQ.Provider>
  )
}

export const useFAQ = () => {
  const context = useContext(FAQ)

  if (!context) throw new Error("useFAQ must be used in a FAQ provider")

  return context
}