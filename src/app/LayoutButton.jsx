import gC from '../lib/getClasses'
import classes from './LayoutButton.module.css'

function visit(id, onClick) {
  try { localStorage.setItem(id + 'Visited', true) } catch { /* decorative only */ }
  onClick()
}

function LayoutButton({ id, style, children, onClick, ...rest }) {
  if (!id) throw new Error('`id` must be defined for a LayoutButton')

  let isSettingsVisited
  try { isSettingsVisited = localStorage.getItem(id + 'Visited') } catch { /* decorative only */ }
  return (
    <button
      type='button'
      style={style}
      onClick={() => visit(id, onClick)}
      className={gC(classes['container'], isSettingsVisited && classes['visited'])}
      {...rest}>
      { children }
    </button>
  )
}

export default LayoutButton
