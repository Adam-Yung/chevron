import { memo } from 'react'
import Dialog, { DialogHeader } from '../settings-panel/Dialog'
import ShortcutTable from './ShortcutTable'
import { SHORTCUT_SECTIONS } from './shortcuts'
import classes from './Cheatsheet.module.css'

function Cheatsheet({ open, onClose }) {
  if (!open) return null
  return (
    <Dialog label="Keyboard shortcuts" className={classes.dialog} returnToSearch onClose={onClose}>
      <DialogHeader title="Keyboard shortcuts" closeLabel="Close cheatsheet" onClose={onClose} />
      <div className={classes.body}>
        {SHORTCUT_SECTIONS.map(section => <ShortcutTable key={section.title} section={section} />)}
      </div>
    </Dialog>
  )
}

export default memo(Cheatsheet)
