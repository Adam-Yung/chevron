import { memo, useContext, useEffect } from 'react'
import { TbArrowRight, TbCopy, TbArrowUpRight, TbSparkles, TbX, TbSearch, TbCheck, TbChevronDown } from 'react-icons/tb'
import { FcGoogle } from 'react-icons/fc'
import { SiBrave, SiDuckduckgo } from 'react-icons/si'
import { SettingsContext, SetSettingsContext } from '../settings/SettingsProvider'
import { useDispatch, useUi } from '../state/UiStore'
import { ui } from '../state/ui'
import { useIntentsContext } from '../app/IntentsContext'
import { getQueryField } from '../features/search/queryFieldId'
import useConfig from '../search/useConfig'
import useDestination from '../search/useDestination'
import { AiPanel, SearchInput, SearchList } from '../features/search/QueryField'
import './command.css'

function EngineIcon({ id }) {
  if (id === 'google') return <FcGoogle />
  if (id === 'duckDuckGo') return <SiDuckduckgo color="#e96a45" />
  if (id === 'brave') return <SiBrave color="#fa6737" />
  return <TbSearch />
}

function useDismissEngines(open, dispatch) {
  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (!e.target.closest('.engine-btn, .engine-list')) dispatch(ui.overlayClosed())
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss, true)
    }
  }, [open, dispatch])
}

function EngineButton() {
  const { engines = {} } = useConfig()
  const { general } = useContext(SettingsContext)
  const setSettings = useContext(SetSettingsContext)
  const id = engines[general.searchEngine] ? general.searchEngine : Object.keys(engines)[0]
  const open = useUi(s => s.overlay === 'engines')
  const dispatch = useDispatch()
  useDismissEngines(open, dispatch)
  const close = () => dispatch(ui.overlayClosed())
  const choose = searchEngine => {
    setSettings(current => ({ ...current, general: { ...current.general, searchEngine } }))
    close()
  }
  return <>
    <button className="engine-btn" title={engines[id]?.name ?? 'Search engine'} aria-label="Choose search engine"
      aria-expanded={open} onClick={() => dispatch(open ? ui.overlayClosed() : ui.overlayOpened('engines'))}>
      <EngineIcon id={id} /><TbChevronDown />
    </button>
    {open && <div className="engine-list" aria-label="Search engine" role="group" data-scrollable>
      {Object.entries(engines).map(([key, engine]) => <button key={key} aria-pressed={key === id}
        autoFocus={key === id} onClick={() => choose(key)}>
        <EngineIcon id={key} /><span>{engine.name}</span>{key === id && <TbCheck />}
      </button>)}
    </div>}
  </>
}

function Destination({ target }) {
  if (target.kind === 'answer') return <><TbCopy /> Copy answer</>
  if (target.kind === 'search') return <><TbSearch /> Search with {target.marquee}</>
  return <><TbArrowUpRight /> Open {target.marquee}</>
}

function Results() {
  const destination = useDestination()
  const query = useUi(s => s.query)
  const prompt = useUi(s => s.aiPrompt)
  const choosing = useUi(s => s.overlay === 'engines')
  const { query: { AI } } = useContext(SettingsContext)
  const perform = useIntentsContext()
  const submit = () => perform({ intent: 'submit', newTab: false })
  if (!query.trim()) return null
  return <div className="command-results" data-scrollable inert={choosing ? '' : undefined}>
    {prompt ? <AiPanel className="command-ai" /> : <>
      <div className="command-actions">
        <button onMouseDown={e => e.preventDefault()} onClick={submit}>
          <Destination target={destination} />
        </button>
        {AI.enabled && <button onMouseDown={e => e.preventDefault()} onClick={() => perform({ intent: 'askAI' })}>
          <TbSparkles />Ask AI
        </button>}
      </div>
      <SearchList />
    </>}
  </div>
}

function Command() {
  const settings = useContext(SettingsContext)
  const active = useUi(s => s.view === 'search')
  const leaving = useUi(s => Boolean(s.leaving))
  const hidden = useUi(s => s.clockOnly)
  const dispatch = useDispatch()
  const perform = useIntentsContext()
  const clear = () => {
    dispatch(ui.typed(''))
    getQueryField()?.focus()
  }
  const submit = e => {
    if (active) perform({ intent: 'submit', newTab: e.metaKey || e.altKey })
    else getQueryField()?.focus()
  }
  return (
    <div className="command" inert={hidden ? '' : undefined} data-leaving={leaving || undefined}
      style={{ '--field-scale': settings.query.field.fontSize / 5, '--list-scale': settings.query.suggestions.fontSize / 1.8 }}>
      <div className="command-bar">
        <EngineButton />
        <SearchInput className="command-input" placeholder="Search or enter address" compact />
        {active && <button className="command-clear" onClick={clear} aria-label="Clear search"><TbX /></button>}
        <button className="command-submit" onMouseDown={e => e.preventDefault()} onClick={submit} aria-label={active ? 'Submit search' : 'Focus search'}>
          <TbArrowRight />
        </button>
      </div>
      <Results />
    </div>
  )
}

export default memo(Command)
