import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { CharacterClass } from '../data/profiles'
import type { Spell } from '../types/character'
import type { SpellCatalogEntry } from '../types/spells'
import {
  catalogSpellName,
  isWarlockCatalogEntry,
  isWarlockSpell,
  schoolLabel,
  searchSpells,
  spellNameLabel,
} from '../lib/spells'
import { i18n, locale } from '../i18n'
import { useSnesAccent } from '../contexts/SnesAccentContext'
import { snesButtonClass } from '../lib/snes'
import { CompactSheetItem, PlusIcon } from './ui'

type SpellSortMode = 'level' | 'school' | 'name' | 'class'

function spellLevel(spell: Spell): number {
  if (spell.isCantrip) return 0
  const level = Number.parseInt(spell.level, 10)
  return Number.isFinite(level) ? level : 0
}

function compareSpells(
  a: Spell,
  b: Spell,
  mode: SpellSortMode,
  characterClass: CharacterClass,
): number {
  const byName = spellNameLabel(a).localeCompare(spellNameLabel(b), locale())
  if (mode === 'name') return byName
  if (mode === 'school') {
    const bySchool = schoolLabel(a.school || '').localeCompare(schoolLabel(b.school || ''), locale())
    return bySchool || byName
  }
  if (mode === 'class') {
    const classOf = (spell: Spell) =>
      characterClass !== 'warlock' && isWarlockSpell(spell) ? 1 : 0
    return classOf(a) - classOf(b) || byName
  }
  return spellLevel(a) - spellLevel(b) || byName
}

function SortLevelIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="11" width="3" height="3" />
      <rect x="6" y="7" width="3" height="7" />
      <rect x="10" y="3" width="3" height="11" />
    </svg>
  )
}

function SortSchoolIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="1" width="2" height="2" />
      <rect x="5" y="3" width="6" height="2" />
      <rect x="3" y="5" width="10" height="2" />
      <rect x="5" y="7" width="6" height="2" />
      <rect x="7" y="9" width="2" height="2" />
      <rect x="4" y="12" width="8" height="2" />
    </svg>
  )
}

function SortClassIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="2" width="5" height="5" />
      <rect x="9" y="2" width="5" height="5" />
      <rect x="2" y="9" width="5" height="5" />
      <rect x="9" y="9" width="5" height="5" />
    </svg>
  )
}

function SortNameIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="2" width="3" height="1" />
      <rect x="1" y="3" width="1" height="5" />
      <rect x="5" y="3" width="1" height="5" />
      <rect x="2" y="5" width="3" height="1" />
      <rect x="1" y="9" width="5" height="1" />
      <rect x="4" y="10" width="2" height="1" />
      <rect x="3" y="11" width="2" height="1" />
      <rect x="1" y="12" width="2" height="1" />
      <rect x="1" y="13" width="5" height="1" />
      <rect x="11" y="2" width="2" height="9" />
      <rect x="9" y="9" width="6" height="2" />
      <rect x="10" y="11" width="4" height="2" />
      <rect x="11" y="13" width="2" height="1" />
    </svg>
  )
}

/** Div, not a button, so sorting still works inside the disabled read-only fieldset. */
function SpellSortButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      className={`bag-icon-btn bag-icon-btn--sm spell-sort-btn${active ? ' is-active' : ''}`}
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  )
}

interface SpellPickerProps {
  characterClass: CharacterClass
  /** Include the warlock spell list (and Genie expanded spells) in the search. */
  includeWarlock?: boolean
  selected: Spell[]
  cantripsOnly: boolean
  showPrepared: boolean
  onChange: (spells: Spell[]) => void
  /** Section heading; the add (+) button sits next to it, like the magic items list. */
  title: string
  titleClassName: string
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
  title,
  titleClassName,
}: SpellPickerProps) {
  const [query, setQuery] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [sortMode, setSortMode] = useState<SpellSortMode | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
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

  function chooseSort(mode: SpellSortMode) {
    if (sortMode === mode) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortMode(mode)
    setSortDir('asc')
  }

  const visible = useMemo(() => {
    if (!sortMode) return selected
    const next = [...selected].sort((a, b) => compareSpells(a, b, sortMode, characterClass))
    return sortDir === 'desc' ? next.reverse() : next
  }, [selected, sortMode, sortDir, characterClass])

  const showClassSort = includeWarlock && characterClass !== 'warlock'

  return (
    <div className="spell-picker">
      <div className="sheet-bento-subhead">
        <h3 className={`dnd5e-section-header ${titleClassName}`}>{title}</h3>
        <div className="spell-picker-tools">
          <div
            className="bag-sort-bar"
            role="group"
            aria-label={cantripsOnly ? i18n.ui.sortCantrips : i18n.ui.sortSpells}
          >
            <SpellSortButton
              label={i18n.ui.sortByLevel}
              active={sortMode === 'level'}
              onClick={() => chooseSort('level')}
            >
              <SortLevelIcon />
            </SpellSortButton>
            <SpellSortButton
              label={i18n.ui.sortBySchool}
              active={sortMode === 'school'}
              onClick={() => chooseSort('school')}
            >
              <SortSchoolIcon />
            </SpellSortButton>
            <SpellSortButton
              label={i18n.ui.sortAlpha}
              active={sortMode === 'name'}
              onClick={() => chooseSort('name')}
            >
              <SortNameIcon />
            </SpellSortButton>
            {showClassSort && (
              <SpellSortButton
                label={i18n.ui.sortByClass}
                active={sortMode === 'class'}
                onClick={() => chooseSort('class')}
              >
                <SortClassIcon />
              </SpellSortButton>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setIsAdding((v) => !v)
            }}
            className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
            title={cantripsOnly ? t.addCantrip : t.addSpell}
            aria-label={cantripsOnly ? t.addCantrip : t.addSpell}
          >
            <PlusIcon />
          </button>
        </div>
      </div>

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

      <div className="bag-v2-list">
        {visible.map((spell) => {
          const isWarlock = characterClass !== 'warlock' && isWarlockSpell(spell)
          const level = Number.parseInt(spell.level, 10)
          const spellLevel = spell.isCantrip ? 0 : Number.isFinite(level) ? level : 0
          const meta = spell.school ? schoolLabel(spell.school) : undefined
          return (
            <CompactSheetItem
              key={spell.id}
              title={spellNameLabel(spell)}
              badge={String(spellLevel)}
              badgeTone="level"
              hideChevron
              meta={meta}
              detail={spell.notes || undefined}
              accent={isWarlock ? 'ocean' : accent}
              actions={
                showPrepared ? (
                  <button
                    type="button"
                    onClick={() => togglePrepared(spell)}
                    className={`bag-icon-btn bag-icon-btn--sm spell-prepared-btn${spell.prepared ? ' is-on' : ''}`}
                    title={t.prepared}
                    aria-label={t.prepared}
                    aria-pressed={spell.prepared}
                  >
                    P
                  </button>
                ) : undefined
              }
              onRemove={() => removeSpell(spell)}
            />
          )
        })}
        {selected.length === 0 && !isAdding && (
          <p className="text-galaxy-color bag-empty">{cantripsOnly ? t.addCantrip : t.addSpell}</p>
        )}
      </div>
    </div>
  )
}
