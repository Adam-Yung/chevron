import { lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef } from 'react'
import { SettingsContext } from '../settings/SettingsProvider'
import { useDispatch, useUi } from '../state/UiStore'
import { ui } from '../state/ui'
import { usePinnedMacros } from '../search/useConfig'
import { useSuggestionsRef } from '../search/SearchProvider'
import useKeyboard from '../input/useKeyboard'
import usePointerInput from '../input/usePointerInput'
import useTouchGestures from '../input/useTouchGestures'
import useNavigationRelease from '../navigation/useNavigationRelease'
import Stage from '../features/stage/Stage'
import QueryField from '../features/search/QueryField'
import { getQueryField } from '../features/search/queryFieldId'
import Dock from '../features/macros/Dock'
import OfflineIndicator from '../features/status/OfflineIndicator'
import GestureHints from '../features/onboarding/GestureHints'
import { isTouch } from '../lib/isMobile'
import Corners from './Corners'
import LaunchOverlay from './LaunchOverlay'
import Notice from './Notice'
import useDocumentTheme from './useDocumentTheme'
import useIntents from './useIntents'
import { IntentsContext } from './IntentsContext'
import classes from './App.module.css'
import './global.css'
import Home from '../editions/Home'
import { editionSlug } from '../editions/edition'
import EditionPicker from '../editions/EditionPicker'

const Settings = lazy(() => import('../features/settings-panel/Settings'))
const Cheatsheet = lazy(() => import('../features/cheatsheet/Cheatsheet'))

function useInput() {
  const settings = useContext(SettingsContext)
  const pinned = usePinnedMacros()
  const suggestionsRef = useSuggestionsRef()
  const intents = useIntents()
  const hotkeys = useMemo(() => new Set(pinned.map(m => m.key).filter(Boolean)), [pinned])
  const hasSuggestions = useCallback(() => suggestionsRef.current.length > 0, [suggestionsRef])
  useKeyboard({ perform: intents.perform, hotkeys, hasSuggestions })
  usePointerInput({ wheelEnabled: settings.appearance.gestures?.enableTrackpad ?? true })
  useTouchGestures(settings.appearance.gestures?.enableSwipe ?? true)
  useNavigationRelease()
  return intents
}

function Overlays({ edition }) {
  const overlay = useUi(s => s.overlay)
  const dispatch = useDispatch()
  const close = useCallback(() => dispatch(ui.overlayClosed()), [dispatch])
  return (
    <Suspense fallback={null}>
      {overlay === 'settings' && <Settings edition={edition} onClose={close} />}
      {overlay === 'editions' && <EditionPicker onClose={close} />}
      {/* Mounted only while open: mounted always, its chunk was fetched at boot, competing with the first paint on slow networks. */}
      {overlay === 'cheatsheet' && <Cheatsheet open onClose={close} />}
    </Suspense>
  )
}

function useEditionLink(edition) {
  useEffect(() => {
    // Keep links to a specific edition in sync after switching in-app, including on file://.
    const url = new URL(location.href)
    const slug = editionSlug(edition)
    if (url.searchParams.has('edition') && url.searchParams.get('edition') !== slug) {
      url.searchParams.set('edition', slug)
      try { window.history.replaceState(null, '', url) } catch { /* Opaque file origins may disallow rewrites. */ }
    }
  }, [edition])
}

function Classic({ view, openMacro }) {
  return <>
    <div className={classes.container}>
      <Stage view={view} onOpenMacro={openMacro} />
      <QueryField />
      <Corners />
    </div>
    <Dock onOpenMacro={openMacro} />
    <GestureHints />
  </>
}

export default function App() {
  useDocumentTheme()
  const { appearance, general } = useContext(SettingsContext)
  const edition = appearance.edition
  const classic = edition === 'classic'
  const speed = Math.max(0, Number(general.animationSpeed) || 0)
  useEditionLink(edition)
  const { openMacro, perform } = useInput()
  const view = useUi(s => s.view)
  const overlay = useUi(s => s.overlay)

  // Closing a panel hands the keyboard back to the search field; not on boot, and not on touch screens, where focusing would pop
  // the on-screen keyboard unasked.
  const previousOverlay = useRef(overlay)
  useEffect(() => {
    const closed = previousOverlay.current && !overlay
    previousOverlay.current = overlay
    if (closed && !isTouch) getQueryField()?.focus({ preventScroll: true })
  }, [overlay])

  return (
    <IntentsContext.Provider value={perform}>
      <div className={`app ${isTouch ? 'is-touch' : ''}`} data-view={view} data-edition={classic ? undefined : edition}
        style={{ '--motion': speed + 'ms' }} data-still={!speed || undefined}>
        {classic
          ? <Classic view={view} openMacro={openMacro} />
          : <Home view={view} onOpen={openMacro} edition={edition} />}
        <LaunchOverlay />
        <Notice />
        <Overlays edition={edition} />
        <OfflineIndicator />
      </div>
    </IntentsContext.Provider>
  )
}
