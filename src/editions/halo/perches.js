export const activeDialog = app => app?.querySelector(':scope > [data-keep-focus] > [role=dialog]')

// Panels own focus and navigation. Follow their actual presence, including
// lazy dialogs and portalled weather reports, without waiting for a hop.
export function followPanels(mascot, rider, visit) {
  const root = mascot.closest('.halo')
  const app = root.closest('.app') || root
  let dialog, mode, page = 0, fraction

  function placeDialog() {
    if (!dialog) return
    const box = dialog.getBoundingClientRect()
    rider.style.setProperty('--seat-x', box.left + box.width * fraction + 'px')
    rider.style.setProperty('--seat-y', box.top + 'px')
  }
  function position() {
    if (dialog) {
      if (rider.parentNode !== app) app.append(rider)
      placeDialog()
    } else {
      if (rider.parentNode !== mascot) mascot.append(rider)
      rider.style.setProperty('--seat-x', page % 2 ? '64%' : '36%')
    }
  }
  function move(next) {
    if (mode === next) return
    mode = next
    page = 0
    if (!dialog) visit(mode === 'orb' ? 'pad' : mode, position)
  }
  function turn(event) {
    if (mode !== 'sites' || dialog || page === event.detail) return
    page = event.detail
    visit('sites', position)
  }
  function select() {
    if (!dialog) return
    // The macro editor has a second tab row inside the active settings pane.
    const buttons = [...dialog.querySelectorAll('[role=tab]')]
    const index = buttons.findLastIndex(t => t.getAttribute('aria-selected') === 'true')
    const next = index < 0 ? .62 : .24 + .52 * index / Math.max(1, buttons.length - 1)
    if (fraction === next) return
    fraction = next
    visit('dialog', position)
  }
  const tabs = new MutationObserver(select)
  const size = window.ResizeObserver && new ResizeObserver(placeDialog)
  function inspect() {
    const next = activeDialog(app)
    if (next === dialog) return
    size?.disconnect()
    tabs.disconnect()
    dialog = next
    if (dialog) {
      fraction = null
      select()
      size?.observe(dialog)
      tabs.observe(dialog, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] })
    } else if (mode) visit(mode === 'orb' ? 'pad' : mode, position)
  }
  function entered(event) {
    if (event.target === dialog) placeDialog()
  }
  const observer = new MutationObserver(inspect)
  observer.observe(app, { childList: true })
  inspect()
  window.addEventListener('resize', placeDialog)
  app.addEventListener('animationend', entered)
  root.addEventListener('sites-page', turn)
  function dispose() {
    observer.disconnect()
    tabs.disconnect()
    size?.disconnect()
    window.removeEventListener('resize', placeDialog)
    app.removeEventListener('animationend', entered)
    root.removeEventListener('sites-page', turn)
  }
  return { move, dispose }
}
