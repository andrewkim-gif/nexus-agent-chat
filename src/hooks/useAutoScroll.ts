/**
 * useAutoScroll - Auto-scroll to bottom with user scroll detection
 */
import { useEffect, useRef, useState } from 'react'

export function useAutoScroll(deps: any[]) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true)
  const isScrollingProgrammatically = useRef(false)

  // Auto-scroll when deps change (new messages)
  useEffect(() => {
    if (!scrollRef.current || !isAutoScrollEnabled) return

    isScrollingProgrammatically.current = true
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight

    setTimeout(() => {
      isScrollingProgrammatically.current = false
    }, 100)
  }, deps)

  // Detect user scroll
  useEffect(() => {
    const element = scrollRef.current
    if (!element) return

    const handleScroll = () => {
      if (isScrollingProgrammatically.current) return

      const isAtBottom = Math.abs(
        element.scrollHeight - element.scrollTop - element.clientHeight
      ) < 50

      setIsAutoScrollEnabled(isAtBottom)
    }

    element.addEventListener('scroll', handleScroll, { passive: true })
    return () => element.removeEventListener('scroll', handleScroll)
  }, [])

  return { scrollRef, isAutoScrollEnabled }
}

