"use client"
import { FAQ as faqs } from "../../types"
import { useContext, createContext, useState, useEffect, SetStateAction } from "react"

interface FAQ {
  faqs: faqs[]
  error: string
  loading: boolean
  fallback: string[]
  setRetry: React.Dispatch<SetStateAction<boolean>>
}

const FAQ = createContext<FAQ | undefined>(undefined)

export const FAQProvider = ({ children }: { children: React.ReactNode }) => {
  const fallback = ['co-editting', 'variations', 'glass', 'modules', 'learning', 'previewer', 'shortcuts', 'flags', 'terminologies', 'air', 'integrations']

  const [error, setError] = useState('')
  const [retry, setRetry] = useState(false)
  const [loading, setLoading] = useState(true)
  const [faqs, setFAQs] = useState<faqs[]>([])

  const getFAQs = async () => {
    setError('')
    setLoading(true)
    try {
      const attempt = await fetch('/api/faqs', {
        headers: {
          "Content-Type": "application/json"
        }
      })

      const contentType = attempt.headers.get('content-type')

      if (!contentType || !contentType.includes('application/json')) {
        setError('Failed to receive response. Restore internet connection and try again.')
        setLoading(false)
        return
      }

      const faqs = await attempt.json()
      if (!attempt.ok) setError(faqs.error || "Failed to get faqs.")
      else setFAQs(faqs)
      setLoading(false)
    } catch {
      setError("Unexpected error occured. Please restore internet connection and try again.")
    }
  }

  useEffect(() => {
    getFAQs()
  }, [])

  useEffect(() => {
    getFAQs()
  }, [retry])

  return (
    <FAQ.Provider value={{ faqs, error, loading, fallback, setRetry }}>
      {children}
    </FAQ.Provider>
  )
}

export const useFAQ = () => {
  const context = useContext(FAQ)

  if (!context) throw new Error("useFAQ must be used in a FAQ provider")

  return context
}