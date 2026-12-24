import { pick } from '../i18n'
import type { CharacterClass, PlayerProfile, SubclassId } from './profiles'

export interface SubclassOption {
  id: SubclassId
  label: string
  labelEn: string
}

/** Subclasses selectable per class (each has its features in CLASS_FEATURE_CATALOG). */
export const SUBCLASS_OPTIONS: Record<CharacterClass, SubclassOption[]> = {
  wizard: [
    { id: 'abjuration', label: 'Escola de Abjuração', labelEn: 'School of Abjuration' },
    { id: 'divination', label: 'Escola de Adivinhação', labelEn: 'School of Divination' },
    { id: 'evocation', label: 'Escola de Evocação', labelEn: 'School of Evocation' },
    { id: 'chronurgy', label: 'Chronurgy Magic', labelEn: 'Chronurgy Magic' },
    { id: 'graviturgy', label: 'Graviturgy Magic', labelEn: 'Graviturgy Magic' },
  ],
  bard: [
    { id: 'lore', label: 'Colégio do Conhecimento', labelEn: 'College of Lore' },
    { id: 'valor', label: 'Colégio da Bravura', labelEn: 'College of Valor' },
    { id: 'eloquence', label: 'Colégio da Eloquência', labelEn: 'College of Eloquence' },
  ],
  ranger: [
    { id: 'hunter', label: 'Caçador', labelEn: 'Hunter' },
    { id: 'beastMaster', label: 'Mestre das Feras', labelEn: 'Beast Master' },
    { id: 'gloomStalker', label: 'Gloom Stalker', labelEn: 'Gloom Stalker' },
  ],
  fighter: [
    { id: 'champion', label: 'Campeão', labelEn: 'Champion' },
    { id: 'battleMaster', label: 'Battle Master', labelEn: 'Battle Master' },
    { id: 'samurai', label: 'Samurai', labelEn: 'Samurai' },
  ],
  rogue: [
    { id: 'thief', label: 'Ladrão', labelEn: 'Thief' },
    { id: 'assassin', label: 'Assassino', labelEn: 'Assassin' },
    { id: 'swashbuckler', label: 'Espadachim', labelEn: 'Swashbuckler' },
  ],
  monk: [
    { id: 'openHand', label: 'Caminho da Mão Aberta', labelEn: 'Way of the Open Hand' },
    { id: 'shadow', label: 'Caminho da Sombra', labelEn: 'Way of Shadow' },
    { id: 'drunkenMaster', label: 'Caminho do Mestre Bêbado', labelEn: 'Way of the Drunken Master' },
  ],
  warlock: [
    { id: 'archfey', label: 'A Arquifada', labelEn: 'The Archfey' },
    { id: 'fiend', label: 'O Corruptor', labelEn: 'The Fiend' },
    { id: 'greatOldOne', label: 'O Grande Antigo', labelEn: 'The Great Old One' },
    { id: 'genie', label: 'O Gênio', labelEn: 'The Genie' },
  ],
}

/** Class level at which the subclass is chosen (PHB 2014). */
export const SUBCLASS_MIN_LEVEL: Record<CharacterClass, number> = {
  wizard: 2,
  bard: 3,
  ranger: 3,
  fighter: 3,
  rogue: 3,
  monk: 3,
  warlock: 1,
}

export type SubclassSelections = Partial<Record<CharacterClass, SubclassId | ''>>

export function subclassOptionLabel(
  characterClass: CharacterClass,
  id: SubclassId | '' | undefined,
): string {
  if (!id) return ''
  return SUBCLASS_OPTIONS[characterClass].find((o) => o.id === id)?.label ?? id
}

/** Same as subclassOptionLabel but in the active UI language (display only, never persist). */
export function subclassOptionDisplay(
  characterClass: CharacterClass,
  id: SubclassId | '' | undefined,
): string {
  if (!id) return ''
  const option = SUBCLASS_OPTIONS[characterClass].find((o) => o.id === id)
  return option ? pick(option.label, option.labelEn) : id
}

/** Geraldo's warlock dip defaults to the Genie patron when nothing was picked. */
function defaultSubclassFor(
  profile: Pick<PlayerProfile, 'id' | 'characterClass' | 'subclassId'> | undefined,
  characterClass: CharacterClass,
): SubclassId | undefined {
  if (!profile) return undefined
  if (characterClass === profile.characterClass) return profile.subclassId
  if (characterClass === 'warlock' && profile.id === 'antunes') return 'genie'
  return undefined
}

/**
 * Subclass in effect for one of the character's classes. A stored '' means "chosen: none"
 * and must not fall back to the profile default.
 */
export function effectiveSubclassId(
  character: { subclassIds?: SubclassSelections },
  profile: Pick<PlayerProfile, 'id' | 'characterClass' | 'subclassId'> | undefined,
  characterClass: CharacterClass,
): SubclassId | undefined {
  const stored = character.subclassIds
  if (stored && characterClass in stored) {
    const id = stored[characterClass]
    if (!id) return undefined
    return SUBCLASS_OPTIONS[characterClass].some((o) => o.id === id) ? id : undefined
  }
  return defaultSubclassFor(profile, characterClass)
}

/**
 * Header label; keeps the curated profile label until the player picks a subclass.
 * Stored values use the canonical Portuguese label; pass localized for on-screen text.
 */
export function subclassDisplayLabel(
  character: { subclassIds?: SubclassSelections },
  profile: Pick<PlayerProfile, 'id' | 'characterClass' | 'subclassId' | 'subclassLabel'> & {
    subclassLabelEn?: string
  },
  warlockLevel: number,
  localized = false,
): string {
  const label = localized ? subclassOptionDisplay : subclassOptionLabel
  const stored = character.subclassIds ?? {}
  const touched =
    profile.characterClass in stored || (warlockLevel > 0 && 'warlock' in stored)
  if (!touched) {
    return localized && profile.subclassLabelEn
      ? pick(profile.subclassLabel, profile.subclassLabelEn)
      : profile.subclassLabel
  }

  const main = label(
    profile.characterClass,
    effectiveSubclassId(character, profile, profile.characterClass),
  )
  if (warlockLevel > 0 && profile.characterClass !== 'warlock') {
    const patron = label(
      'warlock',
      effectiveSubclassId(character, profile, 'warlock'),
    )
    return [main, patron].filter(Boolean).join(' · ')
  }
  return main
}

const ALIGNMENT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['Leal e Bom', 'Lawful Good'],
  ['Neutro e Bom', 'Neutral Good'],
  ['Caótico e Bom', 'Chaotic Good'],
  ['Leal e Neutro', 'Lawful Neutral'],
  ['Neutro', 'True Neutral'],
  ['Caótico e Neutro', 'Chaotic Neutral'],
  ['Leal e Mau', 'Lawful Evil'],
  ['Neutro e Mau', 'Neutral Evil'],
  ['Caótico e Mau', 'Chaotic Evil'],
]

/** Canonical (Portuguese) alignment names — these are the stored values. */
export const ALIGNMENTS: string[] = ALIGNMENT_PAIRS.map(([pt]) => pt)

const ALIGNMENT_ABBREVIATIONS: Record<string, string> = {
  LB: 'Leal e Bom',
  NB: 'Neutro e Bom',
  CB: 'Caótico e Bom',
  LN: 'Leal e Neutro',
  N: 'Neutro',
  NN: 'Neutro',
  CN: 'Caótico e Neutro',
  LM: 'Leal e Mau',
  NM: 'Neutro e Mau',
  CM: 'Caótico e Mau',
  LG: 'Leal e Bom',
  NG: 'Neutro e Bom',
  CG: 'Caótico e Bom',
  LE: 'Leal e Mau',
  NE: 'Neutro e Mau',
  CE: 'Caótico e Mau',
  'LAWFUL GOOD': 'Leal e Bom',
  'NEUTRAL GOOD': 'Neutro e Bom',
  'CHAOTIC GOOD': 'Caótico e Bom',
  'LAWFUL NEUTRAL': 'Leal e Neutro',
  'TRUE NEUTRAL': 'Neutro',
  NEUTRAL: 'Neutro',
  'CHAOTIC NEUTRAL': 'Caótico e Neutro',
  'LAWFUL EVIL': 'Leal e Mau',
  'NEUTRAL EVIL': 'Neutro e Mau',
  'CHAOTIC EVIL': 'Caótico e Mau',
}

/** Map shorthand like "CN" / "LG" (or the English name) to the canonical Portuguese alignment; unknown text passes through. */
export function normalizeAlignment(value: string): string {
  const key = value.trim().toUpperCase()
  return ALIGNMENT_ABBREVIATIONS[key] ?? value
}

type Pair = readonly [string, string]

/** Shows a stored value (PT or EN spelling) in the active language; custom text passes through. */
function localizePair(pairs: ReadonlyArray<Pair>, value: string): string {
  const key = value.trim().toLowerCase()
  if (!key) return value
  const hit = pairs.find(([pt, en]) => pt.toLowerCase() === key || en.toLowerCase() === key)
  return hit ? pick(hit[0], hit[1]) : value
}

export function alignmentLabel(value: string): string {
  return localizePair(ALIGNMENT_PAIRS, normalizeAlignment(value))
}

/** Select options for the alignment picker: stored value stays canonical, label follows the language. */
export function alignmentOptions(): { value: string; label: string }[] {
  return ALIGNMENT_PAIRS.map(([ptName, enName]) => ({ value: ptName, label: pick(ptName, enName) }))
}

/** Official 5e races (PHB, Volo, Mordenkainen, Eberron, Theros, Ravnica...) as [PT, EN]. */
const RACE_PAIRS: ReadonlyArray<Pair> = [
  ['Aasimar', 'Aasimar'],
  ['Anão da Colina', 'Hill Dwarf'],
  ['Anão da Montanha', 'Mountain Dwarf'],
  ['Bugbear', 'Bugbear'],
  ['Centauro', 'Centaur'],
  ['Changeling', 'Changeling'],
  ['Draconato', 'Dragonborn'],
  ['Duergar', 'Duergar'],
  ['Eladrin', 'Eladrin'],
  ['Elfo Alto', 'High Elf'],
  ['Elfo da Floresta', 'Wood Elf'],
  ['Elfo Negro (Drow)', 'Dark Elf (Drow)'],
  ['Fada', 'Fairy'],
  ['Firbolg', 'Firbolg'],
  ['Forjado Bélico (Warforged)', 'Warforged'],
  ['Genasi do Ar', 'Air Genasi'],
  ['Genasi da Água', 'Water Genasi'],
  ['Genasi do Fogo', 'Fire Genasi'],
  ['Genasi da Terra', 'Earth Genasi'],
  ['Githyanki', 'Githyanki'],
  ['Githzerai', 'Githzerai'],
  ['Gnomo da Floresta', 'Forest Gnome'],
  ['Gnomo das Rochas', 'Rock Gnome'],
  ['Gnomo das Profundezas', 'Deep Gnome'],
  ['Goblin', 'Goblin'],
  ['Golias', 'Goliath'],
  ['Halfling', 'Halfling'],
  ['Halfling Pés-Leves', 'Lightfoot Halfling'],
  ['Halfling Robusto', 'Stout Halfling'],
  ['Harengon', 'Harengon'],
  ['Hobgoblin', 'Hobgoblin'],
  ['Humano', 'Human'],
  ['Humano (Variante)', 'Human (Variant)'],
  ['Kenku', 'Kenku'],
  ['Kobold', 'Kobold'],
  ['Leonino', 'Leonin'],
  ['Loxodon', 'Loxodon'],
  ['Meio-Elfo', 'Half-Elf'],
  ['Meio-Orc', 'Half-Orc'],
  ['Minotauro', 'Minotaur'],
  ['Orc', 'Orc'],
  ['Owlin', 'Owlin'],
  ['Povo-Lagarto', 'Lizardfolk'],
  ['Sátiro', 'Satyr'],
  ['Shadar-kai', 'Shadar-kai'],
  ['Shifter', 'Shifter'],
  ['Tabaxi', 'Tabaxi'],
  ['Tiefling', 'Tiefling'],
  ['Tortle', 'Tortle'],
  ['Tritão', 'Triton'],
  ['Yuan-ti', 'Yuan-ti'],
]

/** Official 5e backgrounds (PHB, SCAG, Curse of Strahd, Ghosts of Saltmarsh...) as [PT, EN]. */
const BACKGROUND_PAIRS: ReadonlyArray<Pair> = [
  ['Acólito', 'Acolyte'],
  ['Agente de Facção', 'Faction Agent'],
  ['Andarilho Longínquo', 'Far Traveler'],
  ['Antropólogo', 'Anthropologist'],
  ['Arqueólogo', 'Archaeologist'],
  ['Artesão de Guilda', 'Guild Artisan'],
  ['Artista', 'Entertainer'],
  ['Assombrado', 'Haunted One'],
  ['Cavaleiro', 'Knight'],
  ['Cavaleiro da Ordem', 'Knight of the Order'],
  ['Charlatão', 'Charlatan'],
  ['Cortesão', 'Courtier'],
  ['Criminoso', 'Criminal'],
  ['Eremita', 'Hermit'],
  ['Espião', 'Spy'],
  ['Forasteiro', 'Outlander'],
  ['Gladiador', 'Gladiator'],
  ['Herdeiro', 'Inheritor'],
  ['Herói do Povo', 'Folk Hero'],
  ['Marinheiro', 'Sailor'],
  ['Mercenário Veterano', 'Mercenary Veteran'],
  ['Nobre', 'Noble'],
  ['Órfão', 'Urchin'],
  ['Pirata', 'Pirate'],
  ['Sábio', 'Sage'],
  ['Soldado', 'Soldier'],
]

/** Suggestion lists in the active language (the free-text field accepts either spelling). */
export function raceOptions(): string[] {
  return RACE_PAIRS.map(([ptName, enName]) => pick(ptName, enName))
}
export function backgroundOptions(): string[] {
  return BACKGROUND_PAIRS.map(([ptName, enName]) => pick(ptName, enName))
}
/** Canonical (Portuguese) race name for a stored value in either language, or '' for custom text. */
export function raceKey(value: string): string {
  const key = value.trim().toLowerCase()
  if (!key) return ''
  const hit = RACE_PAIRS.find(([pt, en]) => pt.toLowerCase() === key || en.toLowerCase() === key)
  return hit ? hit[0] : ''
}
export function raceLabel(value: string): string {
  return localizePair(RACE_PAIRS, value)
}
export function backgroundLabel(value: string): string {
  return localizePair(BACKGROUND_PAIRS, value)
}