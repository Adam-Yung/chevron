import { useContext, useState } from 'react'
import { SettingsContext, SetSettingsContext } from '../../settings/SettingsProvider'
import settings from '../../settings/schema'
import SettingsSidebar from './SettingsSidebar'
import SettingsPane from './SettingsPane'
import Dialog, { DialogHeader } from './Dialog'
import classes from './Settings.module.css'

const PATCH_ONLY = ['chevron', 'appearance.colorScheme', 'appearance.activeTheme', 'appearance.themes', 'appearance.style', 'appearance.glassmorphism']

// Keep the original controls and values for Sleeve Patch without showing them in the other layouts.
function visibleSections(edition, showHidden) {
  const hidden = showHidden ? [] : settings.hidden
  const excluded = edition === 'classic' ? hidden : [...hidden, ...PATCH_ONLY]
  return {
    hidden: excluded,
    tabs: [...Object.keys(settings.template).filter(key => !excluded.includes(key)), 'macros']
  }
}

// Edits apply live and persist through SettingsProvider, so closing has nothing to confirm or discard.
export default function Settings({ onClose, edition = 'classic' }) {
  const current = useContext(SettingsContext)
  const setCurrent = useContext(SetSettingsContext)
  const [showHidden, setShowHidden] = useState(false)
  const { tabs, hidden } = visibleSections(edition, showHidden)
  const [chosen, setActiveTab] = useState(tabs[0])
  const tab = tabs.includes(chosen) ? chosen : tabs[0]

  return (
    <Dialog label="Settings" className={classes.dialog} onClose={onClose}>
      <DialogHeader title="Settings" closeLabel="Close settings" onClose={onClose} />
      <div className={classes.body}>
        <SettingsSidebar
          tabs={tabs}
          activeTab={tab}
          onSelect={setActiveTab}
          showHidden={showHidden}
          onToggleHidden={() => setShowHidden(shown => !shown)}
        />
        <div id="settings-pane" key={tab} className={classes.pane} role="tabpanel" aria-labelledby={`settings-tab-${tab}`}>
          <SettingsPane tab={tab} hidden={hidden} current={current} onChange={setCurrent} />
        </div>
      </div>
    </Dialog>
  )
}
