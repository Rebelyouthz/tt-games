"use client"

import { useEffect, useState, type RefObject } from "react"

/** True while the element is on screen and the tab is open: what runs by itself runs only then. */
export function useVisible(ref: RefObject<Element | null>) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let seen = false
    const tell = () => setOn(seen && !document.hidden)
    const io = new IntersectionObserver(([e]) => ((seen = e.isIntersecting), tell()))
    io.observe(el)
    document.addEventListener("visibilitychange", tell)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", tell)
    }
  }, [ref])
  return on
}
