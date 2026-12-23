import { useEffect, useState } from 'react'

const KEY = 'studysync-theme'

function initial() {
  try { return localStorage.getItem(KEY) === 'dark' } catch { return false }
}

/** Light is the default; the choice is remembered. */
export function useTheme() {
  const [dark, setDark] = useState(initial)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light') } catch { /* storage unavailable */ }
  }, [dark])
  return { dark, toggle: () => setDark((d) => !d) }
}
