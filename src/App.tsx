import Splash from './screens/Splash'
import MobileApp from './MobileApp'
import DesktopApp from './desktop/DesktopApp'
import { useCanDesktop, useShell } from './lib/shell'

/** Splash first, then whichever layout fits: the desktop app on wide screens (if chosen), otherwise the phone app. */
export default function App() {
  const canDesktop = useCanDesktop()
  const { layout, splashDone } = useShell()
  if (!splashDone) return <Splash />
  return canDesktop && layout === 'desktop' ? <DesktopApp /> : <MobileApp />
}
