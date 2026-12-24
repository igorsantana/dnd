import { racialTraitsFor } from '../data/race-traits'
import { raceLabel } from '../data/subclasses'
import { i18n } from '../i18n'
import { CompactSheetItem } from './ui'

/** Read-only list of the racial traits for the sheet's race (each row expands in place). */
export function RacialTraitsSection({ race }: { race: string }) {
  const view = racialTraitsFor(race)
  if (!view) return null

  return (
    <div className="dnd5e-subpanel">
      <div className="sheet-bento-subhead">
        <h3 className="text-ocean-color bag-b-col-title">
          🧬 {i18n.ui.racialTraits} · {raceLabel(race)}
        </h3>
      </div>
      <p className="racial-traits-info">{view.info}</p>
      <div className="bag-v2-list">
        {view.traits.map((trait) => (
          <CompactSheetItem key={trait.name} title={trait.name} detail={trait.text} />
        ))}
      </div>
    </div>
  )
}
