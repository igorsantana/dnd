import { useMemo, useState } from 'react'
import type { CharacterClass } from '../data/profiles'
import type { Spell } from '../types/character'
import type { SpellCatalogEntry } from '../types/spells'
import {
  catalogSpellName,
  isWarlockCatalogEntry,
  isWarlockSpell,
  searchSpells,
  spellNameLabel,
} from '../lib/spells'
import { i18n } from '../i18n'
import { useSnesAccent } from '../contexts/SnesAccentContext'
import { snesButtonClass } from '../lib/snes'
import { AddButton, PixelScrollList } from './ui'

interface SpellPickerProps {
  characterClass: CharacterClass
  /** Include the warlock spell list (and Genie expanded spells) in the search. */
  includeWarlock?: boolean
  selected: Spell[]
  cantripsOnly: boolean
  showPrepared: boolean
  onChange: (spells: Spell[]) => void
}

function catalogToSpell(entry: SpellCatalogEntry, prepared: boolean): Spell {
  return {
    id: crypto.randomUUID(),
    catalogId: entry.id,
    name: entry.name,
    level: String(entry.level),
    school: entry.school,
    notes: '',
    prepared,
    isCantrip: entry.level === 0,
  }
}

export function SpellPicker({
  characterClass,
  includeWarlock = false,
  selected,
  cantripsOnly,
  showPrepared,
  onChange,
}: SpellPickerProps) {
  const [query, setQuery] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const accent = useSnesAccent()
  const t = i18n.classes
  const searchId = cantripsOnly ? 'cantrip-search' : 'spell-search'

  const selectedIds = useMemo(
    () => new Set(selected.map((s) => s.catalogId ?? s.name)),
    [selected],
  )

  const options = useMemo(() => {
    if (!query.trim()) return []
    return searchSpells(characterClass, query, cantripsOnly, includeWarlock)
  }, [characterClass, includeWarlock, query, cantripsOnly])

  function toggleSpell(entry: SpellCatalogEntry) {
    const key = entry.id
    if (selectedIds.has(key)) {
      onChange(selected.filter((s) => (s.catalogId ?? s.name) !== key))
      return
    }
    const prepared = showPrepared ? true : false
    onChange([...selected, catalogToSpell(entry, prepared)])
    setQuery('')
    setIsAdding(false)
  }

  function togglePrepared(spell: Spell) {
    onChange(
      selected.map((s) => (s.id === spell.id ? { ...s, prepared: !s.prepared } : s)),
    )
  }

  function removeSpell(spell: Spell) {
    onChange(selected.filter((s) => s.id !== spell.id))
  }

  return (
    <div className="spell-picker">
      {isAdding && (
        <>
          <div className="sheet-field">
            <label className="sheet-label" htmlFor={searchId}>
              {cantripsOnly ? t.searchCantrips : t.searchSpells}
            </label>
            <div className="snes-input">
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={cantripsOnly ? t.searchCantrips : t.searchSpells}
                autoFocus
              />
            </div>
          </div>

          <div className="spell-picker-options">
            {options.map((entry) => {
              const isSelected = selectedIds.has(entry.id)
              const isWarlock = characterClass !== 'warlock' && isWarlockCatalogEntry(entry)
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => toggleSpell(entry)}
                  className={`snes-pill ${snesButtonClass(isWarlock ? 'ocean' : accent)} ${isSelected ? '' : 'snes-pill-muted'}`}
                >
                  {catalogSpellName(entry)}
                  {!cantripsOnly && entry.level > 0 && (
                    <span className="opacity-70"> · {i18n.ui.ordinal(entry.level)}</span>
                  )}
                </button>
              )
            })}
            {query.trim() && options.length === 0 && (
              <p className="text-galaxy-color spell-picker-hint">
                {t.noSpellsFound}
              </p>
            )}
          </div>
        </>
      )}

      {selected.length > 0 && (
        <PixelScrollList count={selected.length}>
          <ul className="spell-picker-selected">
            {selected.map((spell) => {
              const isWarlock = characterClass !== 'warlock' && isWarlockSpell(spell)
              return (
                <li key={spell.id} className="spell-picker-chip">
                  <span
                    className={`snes-pill ${snesButtonClass(isWarlock ? 'ocean' : accent)} ${
                      spell.prepared || !showPrepared ? '' : 'snes-pill-muted'
                    }`}
                  >
                    {spellNameLabel(spell)}
                  </span>
                  <span className="spell-picker-chip-actions">
                    {showPrepared && (
                      <button
                        type="button"
                        onClick={() => togglePrepared(spell)}
                        className="snes-link text-galaxy-color"
                        title={t.prepared}
                      >
                        P
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeSpell(spell)}
                      className="snes-link text-plumber-color"
                    >
                      x
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
        </PixelScrollList>
      )}

      {!isAdding && (
        <AddButton
          onClick={() => setIsAdding(true)}
          label={cantripsOnly ? t.addCantrip : t.addSpell}
        />
      )}
      {isAdding && (
        <button
          type="button"
          className="snes-link text-plumber-color"
          onClick={() => {
            setQuery('')
            setIsAdding(false)
          }}
        >
          [x] {i18n.ui.cancel}
        </button>
      )}
    </div>
  )
}
