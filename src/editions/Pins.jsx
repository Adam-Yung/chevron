import { createContext, memo, useContext } from 'react'
import { TbWorld } from 'react-icons/tb'
import { SiYoutube, SiWhatsapp, SiTelegram, SiGithub, SiReddit, SiOpenai, SiStackoverflow, SiGoogletranslate, SiInstagram, SiSpotify } from 'react-icons/si'
import { SettingsContext } from '../settings/SettingsProvider'
import { useUi } from '../state/UiStore'
import { usePinnedMacros } from '../search/useConfig'
import { feltColor } from '../lib/getCssGradient'

export const OpenSiteContext = createContext(null)

const symbols = {
  youtube: SiYoutube, telegram: SiTelegram, whatsApp: SiWhatsapp, reddit: SiReddit, github: SiGithub,
  stackoverflow: SiStackoverflow, chatGPT: SiOpenai, translate: SiGoogletranslate, instagram: SiInstagram, spotify: SiSpotify
}

// Only the bundled icon registry supplies SVG. A macro can name a symbol but never supply markup.
export function SiteArt({ icon, className = 'pin-art' }) {
  const Symbol = Object.hasOwn(symbols, icon) && symbols[icon]
  const trusted = window.ICONS?.[icon]
  if (Symbol) return <span className={className} aria-hidden='true'><Symbol /></span>
  if (typeof trusted === 'string' && trusted.trimStart().startsWith('<svg')) {
    return <span className={className} aria-hidden='true' dangerouslySetInnerHTML={{ __html: trusted }} />
  }
  return <span className={className} aria-hidden='true'><TbWorld /></span>
}

function Pins({ limit }) {
  const settings = useContext(SettingsContext)
  const onOpen = useContext(OpenSiteContext)
  const shown = useUi(s => s.view === 'idle')
  const sites = usePinnedMacros()
  if (!settings.appearance.dock || sites.length === 0) return null
  return (
    <nav className='pins' aria-label='Pinned sites' data-shown={shown || undefined} inert={shown ? undefined : ''}>
      {sites.slice(0, limit).map((site, i) => (
        <button key={i} type='button' className='pin' data-macro={site.name} aria-label={site.name} title={site.name}
          style={{ '--i': i, '--pin-color': feltColor(site.bgColor) }}
          onClick={e => onOpen(site, e.metaKey || e.ctrlKey)}
          onAuxClick={e => { if (e.button === 1) onOpen(site, true) }}>
          <SiteArt icon={site.icon} />
          <span className='pin-name'>{site.name}</span>
          <kbd className='pin-key'>{site.triggers?.[0]}</kbd>
        </button>
      ))}
    </nav>
  )
}

export default memo(Pins)
