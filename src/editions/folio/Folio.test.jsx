import { act, fireEvent, render, screen } from '@testing-library/react'
import { SettingsContext } from '../../settings/SettingsProvider'
import { UiStoreProvider } from '../../state/UiStore'
import Folio from './Folio'

function renderFolio(format = 'h:mm') {
  const settings = { appearance: { dock: true }, menu: { time: { format, fontSize: 1 } } }
  return render(
    <SettingsContext.Provider value={settings}>
      <UiStoreProvider><Folio /></UiStoreProvider>
    </SettingsContext.Provider>
  )
}

describe('Folio', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 8, 30, 11, 59, 59))
  })

  afterEach(() => vi.useRealTimers())

  it('changes both the greeting and the clock at local noon', () => {
    renderFolio()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good morning.')
    expect(screen.getByText('11:59 AM')).toBeVisible()
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good afternoon.')
    expect(screen.getByText('12:00 PM')).toBeVisible()
  })

  it('honors a custom clock format across midnight', () => {
    vi.setSystemTime(new Date(2026, 8, 30, 23, 59, 59))
    renderFolio('HH:mm:ss')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Good evening.')
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText('00:00:00')).toBeVisible()
    expect(screen.getByText('Thursday, October 1')).toBeInTheDocument()
  })

  it('falls back to vermilion if the stored ink is unknown, then remembers a valid selection', () => {
    localStorage.setItem('chevron.folio.ink', '"Unknown"')
    const page = renderFolio()
    expect(screen.getByRole('button', { name: 'Vermilion', pressed: true })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Indigo' }))
    page.unmount()
    renderFolio()
    expect(screen.getByRole('button', { name: 'Indigo', pressed: true })).toBeInTheDocument()
  })
})
