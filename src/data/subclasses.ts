import type { CharacterClass, PlayerProfile, SubclassId } from './profiles'

export interface SubclassOption {
  id: SubclassId
  label: string
}

/** Subclasses selectable per class (each has its features in CLASS_FEATURE_CATALOG). */
export const SUBCLASS_OPTIONS: Record<CharacterClass, SubclassOption[]> = {
  wizard: [
    { id: 'abjuration', label: 'Escola de Abjuração' },
    { id: 'divination', label: 'Escola de Adivinhação' },
    { id: 'evocation', label: 'Escola de Evocação' },
    { id: 'chronurgy', label: 'Chronurgy Magic' },
    { id: 'graviturgy', label: 'Graviturgy Magic' },
  ],
  bard: [
    { id: 'lore', label: 'Colégio do Conhecimento' },
    { id: 'valor', label: 'Colégio da Bravura' },
    { id: 'eloquence', label: 'Colégio da Eloquência' },
  ],
  ranger: [
    { id: 'hunter', label: 'Caçador' },
    { id: 'beastMaster', label: 'Mestre das Feras' },
    { id: 'gloomStalker', label: 'Gloom Stalker' },
  ],
  fighter: [
    { id: 'champion', label: 'Campeão' },
    { id: 'battleMaster', label: 'Battle Master' },
    { id: 'samurai', label: 'Samurai' },
  ],
  rogue: [
    { id: 'thief', label: 'Ladrão' },
    { id: 'assassin', label: 'Assassino' },
    { id: 'swashbuckler', label: 'Espadachim' },
  ],
  monk: [
    { id: 'openHand', label: 'Caminho da Mão Aberta' },
    { id: 'shadow', label: 'Caminho da Sombra' },
    { id: 'drunkenMaster', label: 'Caminho do Mestre Bêbado' },
  ],
  warlock: [
    { id: 'archfey', label: 'A Arquifada' },
    { id: 'fiend', label: 'O Corruptor' },
    { id: 'greatOldOne', label: 'O Grande Antigo' },
    { id: 'genie', label: 'O Gênio' },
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

/** Header label; keeps the curated profile label until the player picks a subclass. */
export function subclassDisplayLabel(
  character: { subclassIds?: SubclassSelections },
  profile: Pick<PlayerProfile, 'id' | 'characterClass' | 'subclassId' | 'subclassLabel'>,
  warlockLevel: number,
): string {
  const stored = character.subclassIds ?? {}
  const touched =
    profile.characterClass in stored || (warlockLevel > 0 && 'warlock' in stored)
  if (!touched) return profile.subclassLabel

  const main = subclassOptionLabel(
    profile.characterClass,
    effectiveSubclassId(character, profile, profile.characterClass),
  )
  if (warlockLevel > 0 && profile.characterClass !== 'warlock') {
    const patron = subclassOptionLabel(
      'warlock',
      effectiveSubclassId(character, profile, 'warlock'),
    )
    return [main, patron].filter(Boolean).join(' · ')
  }
  return main
}

export const ALIGNMENTS: string[] = [
  'Leal e Bom',
  'Neutro e Bom',
  'Caótico e Bom',
  'Leal e Neutro',
  'Neutro',
  'Caótico e Neutro',
  'Leal e Mau',
  'Neutro e Mau',
  'Caótico e Mau',
]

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
}

/** Map shorthand like "CN" / "LG" to the full Portuguese alignment; unknown text passes through. */
export function normalizeAlignment(value: string): string {
  const key = value.trim().toUpperCase()
  return ALIGNMENT_ABBREVIATIONS[key] ?? value
}

/** Official 5e races (PHB, Volo, Mordenkainen, Eberron, Theros, Ravnica...). */
export const RACES: string[] = [
  'Aasimar',
  'Anão da Colina',
  'Anão da Montanha',
  'Bugbear',
  'Centauro',
  'Changeling',
  'Draconato',
  'Duergar',
  'Eladrin',
  'Elfo Alto',
  'Elfo da Floresta',
  'Elfo Negro (Drow)',
  'Fada',
  'Firbolg',
  'Forjado Bélico (Warforged)',
  'Genasi do Ar',
  'Genasi da Água',
  'Genasi do Fogo',
  'Genasi da Terra',
  'Githyanki',
  'Githzerai',
  'Gnomo da Floresta',
  'Gnomo das Rochas',
  'Gnomo das Profundezas',
  'Goblin',
  'Golias',
  'Halfling',
  'Halfling Pés-Leves',
  'Halfling Robusto',
  'Harengon',
  'Hobgoblin',
  'Humano',
  'Kenku',
  'Kobold',
  'Leonino',
  'Loxodon',
  'Meio-Elfo',
  'Meio-Orc',
  'Minotauro',
  'Orc',
  'Owlin',
  'Povo-Lagarto',
  'Sátiro',
  'Shadar-kai',
  'Shifter',
  'Tabaxi',
  'Tiefling',
  'Tortle',
  'Tritão',
  'Yuan-ti',
]

/** Official 5e backgrounds (PHB, SCAG, Curse of Strahd, Ghosts of Saltmarsh...). */
export const BACKGROUNDS: string[] = [
  'Acólito',
  'Agente de Facção',
  'Andarilho Longínquo',
  'Antropólogo',
  'Arqueólogo',
  'Artesão de Guilda',
  'Artista',
  'Assombrado',
  'Cavaleiro',
  'Cavaleiro da Ordem',
  'Charlatão',
  'Cortesão',
  'Criminoso',
  'Eremita',
  'Espião',
  'Forasteiro',
  'Gladiador',
  'Herdeiro',
  'Herói do Povo',
  'Marinheiro',
  'Mercenário Veterano',
  'Nobre',
  'Órfão',
  'Pirata',
  'Sábio',
  'Soldado',
]
