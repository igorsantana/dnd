import type { CharacterClass } from '../data/profiles'
import { pick } from '../i18n'
import catalog from '../data/spell-catalog.json'
import type { SpellCatalogEntry } from '../types/spells'

const CLASS_FILTER: Record<CharacterClass, string> = {
  wizard: 'Wizard',
  bard: 'Bard',
  ranger: 'Ranger',
  warlock: 'Warlock',
  fighter: '',
  rogue: '',
  monk: '',
}

/** Genie (Djinni) expanded spell list granted at Warlock 1 (2014). */
const GENIE_EXPANDED_SPELL_NAMES = new Set(['Detect Evil and Good', 'Thunderwave'])

/** The Great Old One expanded spell list (1st–3rd level, PHB 2014). */
const GOO_EXPANDED_SPELL_NAMES = new Set([
  'Dissonant Whispers',
  "Tasha's Hideous Laughter",
  'Detect Thoughts',
  'Phantasmal Force',
  'Clairvoyance',
  'Sending',
])

const spells = catalog as SpellCatalogEntry[]

function matches(
  entries: SpellCatalogEntry[],
  query: string,
  cantripsOnly: boolean,
): SpellCatalogEntry[] {
  const q = query.trim().toLowerCase()
  return entries.filter((s) => {
    if (cantripsOnly ? s.level !== 0 : s.level === 0) return false
    if (!q) return true
    return (
      s.name.toLowerCase().includes(q) ||
      s.nameEn.toLowerCase().includes(q) ||
      s.school.toLowerCase().includes(q)
    )
  })
}

function uniqueById(entries: SpellCatalogEntry[]): SpellCatalogEntry[] {
  const byId = new Map<string, SpellCatalogEntry>()
  for (const s of entries) byId.set(s.id, s)
  return [...byId.values()]
}

export function getSpellsForClass(characterClass: CharacterClass): SpellCatalogEntry[] {
  const className = CLASS_FILTER[characterClass]
  if (!className) return []
  const base = spells.filter((s) => s.classes.includes(className))
  if (characterClass === 'warlock') {
    const gooExpanded = spells.filter((s) => GOO_EXPANDED_SPELL_NAMES.has(s.nameEn))
    return uniqueById([...base, ...gooExpanded])
  }
  return base
}

/** Warlock spell list plus the Genie (Djinni) expanded spells. */
export function getWarlockSpells(): SpellCatalogEntry[] {
  const warlock = spells.filter((s) => s.classes.includes('Warlock'))
  const expanded = spells.filter((s) => GENIE_EXPANDED_SPELL_NAMES.has(s.nameEn))
  return uniqueById([...warlock, ...expanded])
}

/** True when a catalog entry comes from the warlock list or the Genie expanded list. */
export function isWarlockCatalogEntry(entry: SpellCatalogEntry): boolean {
  return entry.classes.includes('Warlock') || GENIE_EXPANDED_SPELL_NAMES.has(entry.nameEn)
}

/** True when a saved spell comes from the warlock list or the Genie expanded list. */
export function isWarlockSpell(spell: { catalogId?: string }): boolean {
  if (!spell.catalogId) return false
  const entry = getSpellById(spell.catalogId)
  if (!entry) return false
  return isWarlockCatalogEntry(entry)
}

export function getSpellById(id: string): SpellCatalogEntry | undefined {
  return spells.find((s) => s.id === id)
}

const SCHOOL_EN: Record<string, string> = {
  Encantamento: 'Enchantment',
  Evocação: 'Evocation',
  Transmutação: 'Transmutation',
  Conjuração: 'Conjuration',
  Necromancia: 'Necromancy',
  Adivinhação: 'Divination',
  Ilusão: 'Illusion',
  Abjuração: 'Abjuration',
}

/** Spell school (stored in Portuguese) in the active language. */
export function schoolLabel(school: string): string {
  const en = SCHOOL_EN[school]
  return en ? pick(school, en) : school
}

/** Catalog spell name in the active language. */
export function catalogSpellName(entry: Pick<SpellCatalogEntry, 'name' | 'nameEn'>): string {
  return pick(entry.name, entry.nameEn)
}

/** Name of a saved spell in the active language (falls back to the stored name for custom spells). */
export function spellNameLabel(spell: { catalogId?: string; name: string }): string {
  const entry = spell.catalogId ? getSpellById(spell.catalogId) : undefined
  return entry ? catalogSpellName(entry) : spell.name
}

export function searchSpells(
  characterClass: CharacterClass,
  query: string,
  cantripsOnly: boolean,
  includeWarlock = false,
): SpellCatalogEntry[] {
  const entries = includeWarlock
    ? uniqueById([...getSpellsForClass(characterClass), ...getWarlockSpells()])
    : getSpellsForClass(characterClass)
  return matches(entries, query, cantripsOnly)
}
