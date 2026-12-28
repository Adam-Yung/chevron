import { useRef } from 'react'
import { FiDownload, FiUpload, FiPackage, FiRotateCcw } from 'react-icons/fi'
import classes from './MacrosEditor.module.css'

function Action({ Icon, label, onClick, danger, disabled }) {
  return (
    <button type="button" className={`${classes.btn} ${danger ? classes.danger : ''}`}
      onClick={onClick} disabled={disabled} title={label} aria-label={label}>
      <Icon aria-hidden="true" /><span>{label}</span>
    </button>
  )
}

export default function EditorToolbar({ valid, onSave, onExport, onImport, onLoadBundled, onReset }) {
  const fileInput = useRef(null)
  return (
    <div className={classes.toolbar}>
      <button type="button" className={`${classes.btn} ${classes.primary}`} onClick={onSave} disabled={!valid}>Save now</button>
      <Action Icon={FiDownload} label="Export JSON" onClick={onExport} disabled={!valid} />
      <Action Icon={FiUpload} label="Import JSON…" onClick={() => fileInput.current?.click()} />
      <Action Icon={FiPackage} label="Load bundled" onClick={onLoadBundled} />
      <Action Icon={FiRotateCcw} label="Reset to bundled" onClick={onReset} danger />
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        aria-label="Import JSON file"
        hidden
        onChange={e => {
          onImport(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
