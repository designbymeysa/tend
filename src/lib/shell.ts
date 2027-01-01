import { useEffect, useState } from 'react'
import { create } from 'zustand'

/** Which layout to show. Desktop screens can pick either; phones and narrow windows always get mobile. */
export type Layout = 'desktop' | 'mobile'
export const DESKTOP_QUERY = '(min-width:1100px)'
const KEY = 'tend-layout', SPLASH = 'tend-splash'
const stored = (): Layout | null => { try { const v = localStorage.getItem(KEY); return v === 'desktop' || v === 'mobile' ? v : null } catch { return null } }
const seen = () => { try { return sessionStorage.getItem(SPLASH) === '1' } catch { return false } }

type Shell = {
  layout: Layout; last: Layout | null; splashDone: boolean
  choose: (l: Layout) => void     // splash choice: remember it and continue
  setLayout: (l: Layout) => void  // switch later, from Settings
  showSplash: () => void
}
export const useShell = create<Shell>((set) => ({
  layout: stored() ?? 'desktop', last: stored(), splashDone: seen(),
  choose: (l) => { try { localStorage.setItem(KEY, l); sessionStorage.setItem(SPLASH, '1') } catch { /* ignore */ } set({ layout: l, last: l, splashDone: true }) },
  setLayout: (l) => { try { localStorage.setItem(KEY, l) } catch { /* ignore */ } set({ layout: l, last: l }) },
  showSplash: () => { try { sessionStorage.removeItem(SPLASH) } catch { /* ignore */ } set({ splashDone: false }) },
}))

/** True on a wide, desktop-sized window. */
export function useCanDesktop() {
  const [v, setV] = useState(() => window.matchMedia(DESKTOP_QUERY).matches)
  useEffect(() => {
    const m = window.matchMedia(DESKTOP_QUERY), f = () => setV(m.matches)
    m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  return v
}
