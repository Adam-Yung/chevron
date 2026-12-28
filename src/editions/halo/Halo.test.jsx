import { act, fireEvent, render, screen } from '@testing-library/react'
import { UiStoreProvider, createUiStore } from '../../state/UiStore'
import { ui } from '../../state/ui'
import Halo from './Halo'
import { paintGlass } from './glass'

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
    fireEvent.click(screen.getByText('Cherry dusk'))
    expect(shape.dataset.halo).toBe('orb')
    send(ui.haloOpened('scenes'))
    expect(screen.getByText('Cherry dusk').closest('button')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByLabelText('Back to search'))
    expect(shape.dataset.halo).toBe('bar')
  })

  it('draws only the circular lens, leaving the corners clear', () => {
    const pixels = () => ({ data: new Uint8ClampedArray(320 * 320 * 4) })
    const source = pixels()
    source.data.fill(93)
    const ctx = { drawImage: vi.fn(), getImageData: () => source, createImageData: pixels, putImageData: vi.fn() }
    paintGlass({ getContext: () => ctx }, { naturalWidth: 1280, naturalHeight: 800 })
    const data = ctx.putImageData.mock.calls[0][0].data
    const middle = 4 * (160 * 320 + 160)
    expect(Array.from(data.slice(middle, middle + 4))).toEqual([93, 93, 93, 255])
    expect(data[3]).toBe(0)
    expect(data.at(-1)).toBe(0)
  })
})
