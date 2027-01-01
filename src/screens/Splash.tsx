import { useEffect } from 'react'
import { Layout, useCanDesktop, useShell } from '../lib/shell'
import { IconLaptop, IconPhone } from '../components/Icons'

const base = import.meta.env.BASE_URL

/** Tend logo, stacked: the sprout mark over the wordmark (both exported from the Figma logo component). */
export function Logo({ size = 64 }: { size?: number }) {
  return (
    <div className="logo-stack" aria-label="Tend">
      <img src={`${base}desktop/logo-mark.svg`} width={size} height={size} alt="" />
      <img src={`${base}desktop/logo-wordmark.svg`} width={size * 1.6} height={size * 1.6 * (7.01521 / 18.0992)} alt="" />
    </div>
  )
}

/**
 * First screen of every visit. On a desktop-sized window it asks which layout to continue in;
 * on a phone it is a short splash and then the app.
 */
export default function Splash() {
  const canDesktop = useCanDesktop()
  const { choose, last } = useShell()
  const go = (l: Layout) => choose(l)

  useEffect(() => {
    if (canDesktop) return
    const quick = window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 500 : 1400
    const t = setTimeout(() => go('mobile'), quick)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canDesktop])

  return (
    <div className={`splash ${canDesktop ? 'choose' : 'quick'}`} onClick={canDesktop ? undefined : () => go('mobile')} role={canDesktop ? undefined : 'button'} aria-label={canDesktop ? undefined : 'Tend. Tap to continue'}>
      <div className="splash-body">
        <Logo size={canDesktop ? 84 : 72} />
        <p className="splash-tag">A calm place to plan your days.</p>
      </div>
      {canDesktop && (
        <div className="splash-choice" role="group" aria-label="Choose a layout">
          <button className={`btn ${last !== 'mobile' ? 'primary' : ''}`} autoFocus={last !== 'mobile'} onClick={() => go('desktop')}><IconLaptop size={20} color={last !== 'mobile' ? '#fff' : undefined} /> Continue in desktop mode</button>
          <button className={`btn ${last === 'mobile' ? 'primary' : ''}`} autoFocus={last === 'mobile'} onClick={() => go('mobile')}><IconPhone size={20} color={last === 'mobile' ? '#fff' : undefined} /> Continue in mobile mode</button>
          <p className="footnote muted">Mobile mode shows the phone-sized app in a frame. You can switch any time in Settings.</p>
        </div>
      )}
    </div>
  )
}
