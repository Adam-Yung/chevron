import { act, fireEvent, render, screen } from '@testing-library/react'
import { UiStoreProvider, createUiStore } from '../../state/UiStore'
import { ui } from '../../state/ui'
import Halo from './Halo'

function mount() {
  const store = createUiStore()
  const { container } = render(
    <UiStoreProvider store={store}>
      <Halo search={<textarea id="chevron-query" />} />
    </UiStoreProvider>
  )
  const shape = container.querySelector('[data-halo]')
  const send = action => act(() => { store.dispatch(action) })
  return { shape, send }
}

describe('Bubble', () => {
  it('keeps one surface while changing functions and retains the active query', () => {
    const { shape, send } = mount()
    const field = screen.getByRole('textbox')
    expect(shape.dataset.halo).toBe('orb')
    fireEvent.click(screen.getByLabelText('Open search and controls'))
    expect(shape.dataset.halo).toBe('bar')
    expect(field).toHaveFocus()
    send(ui.typed('what time'))
    expect(shape.dataset.halo).toBe('search')
    send(ui.aiAsked())
    expect(shape.dataset.halo).toBe('ai')
    send(ui.escaped())
    expect(shape.dataset.halo).toBe('search')
    send(ui.escaped())
    send(ui.macrosToggled(true))
    expect(shape.dataset.halo).toBe('sites')
    send(ui.escaped())
    expect(shape.dataset.halo).toBe('orb')
    expect(shape).toBeInTheDocument()
    expect(field).toBeInTheDocument()
  })

  it('selects a new background, closes, and remembers the selection', () => {
    const { shape, send } = mount()
    send(ui.haloOpened('scenes'))
    expect(shape.dataset.halo).toBe('scenes')
    fireEvent.click(screen.getByText('Mint spring'))
    expect(shape.dataset.halo).toBe('orb')
    send(ui.haloOpened('scenes'))
    expect(screen.getByText('Mint spring').closest('button')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByLabelText('Back to search'))
    expect(shape.dataset.halo).toBe('bar')
  })

  it('keeps the same frog attached to the launcher as search and sites open', () => {
    const { shape, send } = mount()
    const frog = shape.querySelector('.pond-friend')
    const friend = shape.querySelector('.pond-mascot')
    expect(friend).toHaveAttribute('aria-hidden', 'true')
    send(ui.haloOpened())
    expect(shape.querySelector('.pond-mascot')).toBe(friend)
    send(ui.typed('spring'))
    expect(shape.querySelector('.pond-mascot')).toBe(friend)
    send(ui.escaped())
    send(ui.macrosToggled(true))
    expect(shape.querySelector('[data-dock=sites] .pond-friend')).toBe(frog)
    send(ui.escaped())
    expect(shape.querySelector('[data-dock=pad] .pond-friend')).toBe(frog)
  })
})
