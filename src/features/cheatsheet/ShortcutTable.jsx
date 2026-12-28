import { FiSearch, FiGrid, FiCommand } from 'react-icons/fi'
import { KEY_LABELS } from './shortcuts'
import classes from './Cheatsheet.module.css'

const ICONS = { Search: FiSearch, 'Sites menu': FiGrid, Anywhere: FiCommand }

function Combo({ combo }) {
  return (
    <span className={classes.combo}>
      {combo.map((key, i) => (
        <span key={i} className={classes.combo}>
          {i > 0 && <span className={classes.plus}>{key === 'Space' ? '›' : '+'}</span>}
          <kbd className={classes.kbd}>{KEY_LABELS[key] || key}</kbd>
        </span>
      ))}
    </span>
  )
}

export default function ShortcutTable({ section }) {
  const Icon = ICONS[section.title]
  return (
    <section className={classes.section}>
      <h3 className={classes.sectionTitle}>{Icon && <Icon aria-hidden="true" />}{section.title}</h3>
      <table className={classes.table}>
        <tbody>
          {section.rows.map(row => (
            <tr key={row.label} className={classes.row}>
              <td className={classes.labelCell}>{row.label}</td>
              <td className={classes.keysCell}>
                <div className={classes.keys}>
                  {row.keys.map(combo => <Combo key={combo.join()} combo={combo} />)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
