// Match the routes in src/input/keyRouter.js. Each inner array holds one key combination.
export const SHORTCUT_SECTIONS = [
  {
    title: 'Search',
    rows: [
      { keys: [['Type']], label: 'Start a search' },
      { keys: [['Enter']], label: 'Open a result or copy an answer' },
      { keys: [['Alt', 'Enter'], ['Cmd', 'Enter']], label: 'Open in a new tab' },
      { keys: [['Ctrl', 'Enter']], label: 'Bypass macros and search the web' },
      { keys: [['ArrowUp'], ['ArrowDown'], ['Shift', 'Tab']], label: 'Move through suggestions' },
      { keys: [['Tab']], label: 'Select or complete a suggestion' },
      { keys: [['Shift', 'Delete']], label: 'Remove from search history' },
      { keys: [['Space', 'Space']], label: 'Ask the AI' },
      { keys: [['Esc']], label: 'Clear the query' }
    ]
  },
  {
    title: 'Sites menu',
    rows: [
      { keys: [['Shift'], ['Right-click'], ['Scroll up']], label: 'Open the menu' },
      { keys: [['Type']], label: 'Filter sites' },
      { keys: [['ArrowLeft'], ['ArrowRight'], ['Tab']], label: 'Move between sites' },
      { keys: [['Enter']], label: 'Open the selected site' },
      { keys: [['Shift', '<letter>']], label: 'Open the card showing that letter' },
      { keys: [['Esc'], ['Shift']], label: 'Close the menu' }
    ]
  },
  {
    title: 'Anywhere',
    rows: [
      { keys: [['?']], label: 'Show shortcuts with an empty query' },
      { keys: [['Esc']], label: 'Close the active panel' }
    ]
  }
]

export const KEY_LABELS = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  '<letter>': 'Letter'
}
