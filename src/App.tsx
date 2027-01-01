import Splash from './screens/Splash'
import MobileApp from './MobileApp'
import DesktopApp from './desktop/DesktopApp'
import { useEffect } from 'react'
import { useCanDesktop, useShell } from './lib/shell'
import { useTend } from './state/store'

/** Applies the chosen theme to the page. "Match" follows the device setting live. */
function useTheme() {
  const theme = useTend((s) => s.settings.theme)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => { document.documentElement.dataset.theme = theme === 'dark' || (theme === 'match' && mq.matches) ? 'dark' : 'light' }
    apply(); mq.addEventListener('change', apply); return () => mq.removeEventListener('change', apply)
  }, [theme])
}

/** Splash first, then whichever layout fits: the desktop app on wide screens (if chosen), otherwise the phone app. */
export default function App() {
  useTheme()
  const canDesktop = useCanDesktop()
  const { layout, splashDone } = useShell()
  if (!splashDone) return <Splash />
  return canDesktop && layout === 'desktop' ? <DesktopApp /> : <MobileApp />
}
