import { lazy, memo, Suspense, useCallback, useContext, useLayoutEffect } from 'react'
import { SettingsContext } from '../../settings/SettingsProvider'
import { useDispatch, useUi } from '../../state/UiStore'
import { ui } from '../../state/ui'
import { useSuggestionList } from '../../search/SearchProvider'
import { takeBootInput } from '../../app/bootShell'
import { sameSuggestion } from '../../search/suggestions'
import Suggestions, { SUGGESTIONS_LISTBOX_ID, suggestionOptionId } from './Suggestions'
import useAdaptiveFontSize from './useAdaptiveFontSize'
import usePick from './usePick'
import { getQueryField, QUERY_FIELD_ID } from './queryFieldId'
import classes from './QueryField.module.css'

const AIcompletion = lazy(() => import('../ai/AIcompletion'))

// A layout effect: the shell's field leaves the DOM in this same task, so focus moves straight to the real field and no key typed in
// between is lost.
function useBootHandoff(dispatch) {
  useLayoutEffect(() => {
    const field = getQueryField()
    const early = takeBootInput()
    if (early) dispatch(ui.typed(early))
    // On touch screens focusing at load would pop the on-screen keyboard unasked.
    if (document.activeElement?.closest('[data-keep-focus]')) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    field?.focus({ preventScroll: true })
  }, [dispatch])
}

export function AiPanel({ className = classes['ai-completion'] }) {
  const prompt = useUi(s => s.aiPrompt)
  const dispatch = useDispatch()
  const close = useCallback(() => dispatch(ui.aiClosed()), [dispatch])
  if (!prompt) return null
  return (
    <Suspense fallback={null}>
      <AIcompletion query={prompt} className={className} onClose={close} />
    </Suspense>
  )
}

export function SearchInput({ className, placeholder = ' ', compact }) {
  const settings = useContext(SettingsContext)
  const query = useUi(s => s.query)
  const selection = useUi(s => s.selection)
  const prompt = useUi(s => s.aiPrompt)
  const items = useSuggestionList()
  const dispatch = useDispatch()
  useBootHandoff(dispatch)
  const activeIndex = selection ? items.findIndex(s => sameSuggestion(s, selection)) : -1
  const open = Boolean(query.trim()) && items.length > 0 && !prompt
  return (
    <textarea id={QUERY_FIELD_ID} className={className} value={query} rows={1} placeholder={placeholder} wrap={compact ? 'off' : 'soft'}
        onChange={e => dispatch(ui.typed(compact ? e.target.value.replace(/[\r\n]+/g, ' ') : e.target.value))}
        role='combobox' aria-label='Search' aria-autocomplete='list' aria-expanded={open} aria-controls={SUGGESTIONS_LISTBOX_ID}
        aria-activedescendant={open && activeIndex >= 0 ? suggestionOptionId(activeIndex) : undefined}
        autoComplete='off' autoCorrect='off' autoCapitalize='off' spellCheck={false}
        style={{ caretColor: settings.query.field.caret || (compact && query) ? undefined : 'transparent' }} />
  )
}

export function SearchList() {
  const query = useUi(s => s.query)
  const selection = useUi(s => s.selection)
  const items = useSuggestionList()
  const { pick, hover } = usePick()
  const prompt = useUi(s => s.aiPrompt)
  if (prompt || !query.trim() || !items.length) return null
  return <Suggestions items={items} selection={selection} query={query} onPick={pick} onHover={hover} />
}

/** Classic sizing stays isolated from the fixed-height search bars. */
function QueryField() {
  const settings = useContext(SettingsContext)
  const query = useUi(s => s.query)
  const leaving = useUi(s => Boolean(s.leaving))
  const [boxRef, fontSize] = useAdaptiveFontSize(query, settings.query.field.fontSize)
  return (
    <div ref={boxRef} className={classes.container} data-leaving={leaving || undefined}
      style={{ '--font-size': fontSize + 'em', '--font-size-suggestions': settings.query.suggestions.fontSize + 'em' }}>
      <AiPanel />
      <SearchInput className={classes.field} />
      <SearchList />
    </div>
  )
}

export default memo(QueryField)
