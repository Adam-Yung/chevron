import { memo, useLayoutEffect, useRef } from 'react'
import { FiChevronRight } from 'react-icons/fi'
import MacroIcon from '../macros/MacroIcon'
import classes from './MacrosEditor.module.css'
import { bgPreviewCss } from './colorHelpers'

// Bring the open form into reach, including rows added at the very end of a long list.
function RowHeader({ bgColor, icon, title, detail, isOpen, onToggle, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!isOpen) return
    ref.current.focus({ preventScroll: true })
    ref.current.scrollIntoView?.({ block: 'start', inline: 'nearest' })
  }, [isOpen])
  return (
    <div className={classes.rowHeader}>
      {icon ? <MacroIcon icon={icon} className={classes.siteIcon} />
        : <span className={classes.swatch} style={{ background: bgPreviewCss(bgColor) }} aria-hidden="true" />}
      <button ref={ref} type="button" className={classes.rowTitle} onClick={onToggle} aria-expanded={isOpen} title={title}>
        <span className={classes.rowName}>{title}</span>
        {detail && <span className={classes.rowDetail}>{detail}</span>}
        <FiChevronRight className={classes.rowChevron} aria-hidden="true" />
      </button>
      <span className={classes.rowActions}>{children}</span>
    </div>
  )
}

export default memo(RowHeader)
