import { useContext } from 'react'
import { TbCircleCheckFilled } from 'react-icons/tb'
import { SettingsContext, SetSettingsContext } from '../settings/SettingsProvider'
import Dialog, { DialogHeader } from '../features/settings-panel/Dialog'
import { EDITIONS } from './edition'
import horizon from './horizon-preview.webp'
import folio from './folio-preview.webp'
import signal from './signal-preview.webp'
import halo from './horizon/lofoten.webp'
import './picker.css'

const previews = { horizon, folio, signal, halo }

export default function EditionPicker({ onClose }) {
  const { appearance } = useContext(SettingsContext)
  const setSettings = useContext(SetSettingsContext)
  const choose = edition => {
    setSettings(current => ({ ...current, appearance: { ...current.appearance, edition } }))
    onClose()
  }

  return <Dialog label="Switch start page" onClose={onClose} className="switcher">
    <DialogHeader title="Choose your start page" closeLabel="Close start pages" onClose={onClose} />
    <div className="switcher-list">
      {Object.entries(previews).map(([key, image]) => (
        <button key={key} onClick={() => choose(key)} aria-pressed={appearance.edition === key}>
          <div className="switcher-preview" data-preview={key}>
            <img src={image} alt="" width="530" height="331" />
          </div>
          <span>{EDITIONS[key]}{appearance.edition === key && <TbCircleCheckFilled />}</span>
        </button>
      ))}
    </div>
  </Dialog>
}
