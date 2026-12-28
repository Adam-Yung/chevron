import { useLayoutEffect, useRef } from 'react'
import { FiX } from 'react-icons/fi'
import { closeOnBackdrop, closeOnEscape } from '../../app/dialogEvents'
import classes from './Dialog.module.css'

// Portals need the current palette, without inheriting positioning or clipping from a scrolling pane.
export function dialogRoot() {
  return document.querySelector('.app[data-edition]') ?? document.getElementById('root')
}

function useDialogFocus(returnToSearch) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const previous = document.activeElement
    const editable = previous?.matches('input, textarea') || previous?.isContentEditable
    const search = returnToSearch && !editable && !window.matchMedia?.('(pointer: coarse)').matches
    if (!ref.current.contains(previous)) ref.current.focus({ preventScroll: true })
    return () => {
      const target = search ? document.querySelector('[role="combobox"]') : previous
      if (target?.isConnected) target.focus({ preventScroll: true })
    }
  }, [returnToSearch])
  return ref
}

// Only inspect tab stops when Tab is pressed. The list changes as sections expand, tabs switch and forms validate.
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]'
function tabStop(element) {
  return element.tabIndex >= 0 && !element.disabled && !element.hidden && element.checkVisibility?.() !== false
}

export function wrapTab(event) {
  if (event.key !== 'Tab' || event.defaultPrevented) return
  const dialog = event.currentTarget
  const stops = Array.from(dialog.querySelectorAll(FOCUSABLE)).filter(tabStop)
  const first = stops[0]
  const last = stops.at(-1)
  const edge = event.shiftKey ? first : last
  if (document.activeElement !== edge && document.activeElement !== dialog) return
  event.preventDefault()
  const next = event.shiftKey ? last : first
  next?.focus()
}

const TAB_STEPS = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }

// Shared by both tab lists. All panels are local so selection can follow keyboard focus immediately.
export function navigateTabs(event) {
  const { key, currentTarget, target } = event
  if (!Object.hasOwn(TAB_STEPS, key) && key !== 'Home' && key !== 'End') return
  const tabs = Array.from(currentTarget.querySelectorAll('[role="tab"]'))
  const step = (tabs.indexOf(target) + (TAB_STEPS[key] ?? 0) + tabs.length) % tabs.length
  const next = key === 'Home' ? tabs[0] : key === 'End' ? tabs.at(-1) : tabs[step]
  event.preventDefault()
  next.focus()
  next.click()
}

export function DialogHeader({ title, closeLabel, onClose, children }) {
  return (
    <header className={classes.header}>
      <h2 className={classes.title}>{title}</h2>
      {children}
      <button type="button" className={classes.closeButton} onClick={onClose} aria-label={closeLabel} title="Close (Esc)">
        <FiX size="20" />
      </button>
    </header>
  )
}

// Focus and input change immediately. The entrance animation never gates closing or restores a stale focus target.
export default function Dialog({ label, onClose, returnToSearch, className, children }) {
  const ref = useDialogFocus(returnToSearch)
  return (
    <div className={classes.backdrop} onPointerDown={e => closeOnBackdrop(e, onClose)} data-keep-focus="true">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        onKeyDown={event => {
          wrapTab(event)
          closeOnEscape(event, onClose)
        }}
        className={`${classes.dialog} ${className}`}>
        {children}
      </div>
    </div>
  )
}
