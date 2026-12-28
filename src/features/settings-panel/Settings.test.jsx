import { fireEvent, render, screen, within } from '@testing-library/react'
import SettingsProvider from '../../settings/SettingsProvider'
import Settings from './Settings'

const show = (edition, onClose = vi.fn()) => (
  <SettingsProvider><Settings onClose={onClose} edition={edition} /></SettingsProvider>
)
const tab = name => screen.getByRole('tab', { name })
const select = name => fireEvent.click(tab(name))

describe('Settings', () => {
  it('hides Classic options in each new layout, even if their section was expanded', () => {
    const view = render(show('classic'))
    select('Appearance')
    expect(tab('Sleeve Patch')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Bubble' })).toHaveValue('halo')
    fireEvent.click(screen.getByRole('button', { name: 'Expand themes' }))
    expect(screen.getByRole('button', { name: 'Expand default' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show advanced' }))
    for (const edition of ['horizon', 'signal', 'folio', 'halo']) {
      view.rerender(show(edition))
      expect(screen.queryByRole('tab', { name: 'Sleeve Patch' })).toBeNull()
      expect(screen.queryByRole('button', { name: 'Expand default' })).toBeNull()
      expect(screen.getByRole('combobox', { name: 'Start page' })).toBeInTheDocument()
      expect(screen.getByRole('switch', { name: 'Dock' })).toBeChecked()
    }
  })

  it('keeps focus in the panel and lets the focused section navigate by keyboard', () => {
    const close = vi.fn()
    const view = render(show('signal', close))
    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    const dismiss = screen.getByRole('button', { name: 'Close settings' })
    expect(dialog).toHaveFocus()
    fireEvent.keyDown(dialog, { key: 'Tab' })
    expect(dismiss).toHaveFocus()
    fireEvent.keyDown(dismiss, { key: 'Tab', shiftKey: true })
    expect(screen.getByRole('switch', { name: 'Open results in a new tab' })).toHaveFocus()
    fireEvent.keyDown(document.activeElement, { key: 'Tab' })
    expect(dismiss).toHaveFocus()
    fireEvent.keyDown(tab('General'), { key: 'ArrowDown' })
    expect(tab('Appearance')).toHaveFocus()
    expect(screen.getByRole('tabpanel', { name: 'Appearance' })).toBeInTheDocument()
    fireEvent.keyDown(tab('Appearance'), { key: 'Home' })
    expect(tab('General')).toHaveFocus()
    fireEvent.keyDown(tab('General'), { key: 'ArrowLeft' })
    const sections = screen.getByRole('tablist', { name: 'Settings sections' })
    expect(within(sections).getByRole('tab', { name: 'Macros' })).toHaveFocus()
    fireEvent.keyDown(document.activeElement, { key: 'Escape' })
    expect(close).toHaveBeenCalledOnce()
    view.unmount()
  })

  it('gives the number input and masked key an accessible name', () => {
    render(show('folio'))
    expect(screen.getByRole('spinbutton', { name: /animation speed/i })).toHaveValue(250)
    select('Weather')
    expect(screen.getByLabelText('API key')).toHaveAttribute('type', 'password')
  })
})
