import { CLASS_FEATURE_CATALOG } from '../data/class-features'
import type { CharacterClass, SubclassId } from '../data/profiles'
import { proficiencyBonusForLevel } from '../data/spell-slots'
import type {
  AbilityScores,
  Character,
  ClassFeatures,
  SkillProficiencyLevel,
} from '../types/character'
import {
  abilityModifier,
  classLevelForFeatures,
  effectiveMaxChoices,
  parseLevel,
} from './class-features'

export type AbilityKey = keyof AbilityScores

export type SkillId =
  | 'athletics'
  | 'acrobatics'
  | 'stealth'
  | 'sleightOfHand'
  | 'arcana'
  | 'history'
  | 'investigation'
  | 'nature'
  | 'religion'
  | 'insight'
  | 'animalHandling'
  | 'medicine'
  | 'perception'
  | 'survival'
  | 'performance'
  | 'deception'
  | 'intimidation'
  | 'persuasion'

export interface SkillMeta {
  id: SkillId
  label: string
  ability: AbilityKey
}

export interface AbilityGroupMeta {
  key: AbilityKey
  short: string
  full: string
  skills: { id: SkillId; label: string }[]
}

export const ABILITY_GROUPS: AbilityGroupMeta[] = [
  {
    key: 'strength',
    short: 'FOR',
    full: 'Força',
    skills: [{ id: 'athletics', label: 'Atletismo' }],
  },
  {
    key: 'dexterity',
    short: 'DES',
    full: 'Destreza',
    skills: [
      { id: 'acrobatics', label: 'Acrobacia' },
      { id: 'stealth', label: 'Furtividade' },
      { id: 'sleightOfHand', label: 'Prestidigitação' },
    ],
  },
  {
    key: 'constitution',
    short: 'CON',
    full: 'Constituição',
    skills: [],
  },
  {
    key: 'intelligence',
    short: 'INT',
    full: 'Inteligência',
    skills: [
      { id: 'arcana', label: 'Arcanismo' },
      { id: 'history', label: 'História' },
      { id: 'investigation', label: 'Investigação' },
      { id: 'nature', label: 'Natureza' },
      { id: 'religion', label: 'Religião' },
    ],
  },
  {
    key: 'wisdom',
    short: 'SAB',
    full: 'Sabedoria',
    skills: [
      { id: 'insight', label: 'Intuição' },
      { id: 'animalHandling', label: 'Lidar c/ Animais' },
      { id: 'medicine', label: 'Medicina' },
      { id: 'perception', label: 'Percepção' },
      { id: 'survival', label: 'Sobrevivência' },
    ],
  },
  {
    key: 'charisma',
    short: 'CAR',
    full: 'Carisma',
    skills: [
      { id: 'performance', label: 'Atuação' },
      { id: 'deception', label: 'Enganação' },
      { id: 'intimidation', label: 'Intimidação' },
      { id: 'persuasion', label: 'Persuasão' },
    ],
  },
]

const SKILL_BY_ID: Record<SkillId, { label: string; ability: AbilityKey; abilityShort: string }> =
  Object.fromEntries(
    ABILITY_GROUPS.flatMap((group) =>
      group.skills.map((s) => [
        s.id,
        { label: s.label, ability: group.key, abilityShort: group.short },
      ]),
    ),
  ) as Record<SkillId, { label: string; ability: AbilityKey; abilityShort: string }>

const SKILL_ID_SET = new Set<string>(Object.keys(SKILL_BY_ID))

export function isSkillId(value: string): value is SkillId {
  return SKILL_ID_SET.has(value)
}

/** PHB 2014 saving throw proficiencies granted by starting/primary class. */
export const CLASS_SAVING_THROWS: Record<CharacterClass, readonly AbilityKey[]> = {
  wizard: ['intelligence', 'wisdom'],
  bard: ['dexterity', 'charisma'],
  ranger: ['strength', 'dexterity'],
  fighter: ['strength', 'constitution'],
  rogue: ['dexterity', 'intelligence'],
  monk: ['strength', 'dexterity'],
  warlock: ['wisdom', 'charisma'],
}

export function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`
}

/** Total-level proficiency bonus (5e multiclassing always uses total character level). */
export function resolveProficiencyBonus(
  character: Pick<Character, 'level' | 'proficiencyBonus'>,
): number {
  const raw = Number.parseInt((character.proficiencyBonus ?? '').replace(/[^\d-]/g, ''), 10)
  if (Number.isFinite(raw) && raw > 0) return raw
  const fallback = proficiencyBonusForLevel(parseLevel(character.level))
  return Number.parseInt(fallback.replace(/\D/g, ''), 10) || 2
}

function defaultSaveProficient(
  character: Pick<Character, 'level' | 'classLevels'>,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  ability: AbilityKey,
): boolean {
  if (CLASS_SAVING_THROWS[characterClass].includes(ability)) return true
  const classLevel = classLevelForFeatures(character, characterClass)
  if (characterClass === 'ranger' && subclassId === 'gloomStalker' && classLevel >= 7 && ability === 'wisdom') {
    return true
  }
  if (characterClass === 'fighter' && subclassId === 'samurai' && classLevel >= 7 && ability === 'wisdom') {
    return true
  }
  if (characterClass === 'monk' && classLevel >= 14) {
    return true
  }
  if (characterClass === 'rogue' && classLevel >= 15 && ability === 'wisdom') {
    return true
  }
  return false
}

export function isSaveProficient(
  character: Pick<Character, 'level' | 'classLevels' | 'savingThrows'>,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  ability: AbilityKey,
): boolean {
  const explicit = character.savingThrows?.[ability]
  if (typeof explicit === 'boolean') return explicit
  return defaultSaveProficient(character, characterClass, subclassId, ability)
}

export function computeSaveBonus(
  character: Pick<Character, 'abilities' | 'level' | 'proficiencyBonus' | 'classLevels' | 'savingThrows'>,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  ability: AbilityKey,
  abilityShort: string,
): { total: number; proficient: boolean; tooltip: string } {
  const mod = abilityModifier(character.abilities[ability])
  const prof = resolveProficiencyBonus(character)
  const proficient = isSaveProficient(character, characterClass, subclassId, ability)
  const total = mod + (proficient ? prof : 0)
  const parts = [`${formatSigned(mod)} ${abilityShort}`]
  if (proficient) parts.push(`${formatSigned(prof)} Proficiência`)
  return {
    total,
    proficient,
    tooltip: `${parts.join(' ')} = ${formatSigned(total)} · Clique para alternar proficiência`,
  }
}

export function toggleSaveProficiency(
  character: Character,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  ability: AbilityKey,
): Character {
  const current = isSaveProficient(character, characterClass, subclassId, ability)
  return {
    ...character,
    savingThrows: {
      ...(character.savingThrows ?? {}),
      [ability]: !current,
    },
  }
}

function activeExpertiseChoiceKey(
  characterClass: CharacterClass,
  classLevel: number,
): 'bardExpertise' | 'rogueExpertise' | null {
  if (characterClass === 'bard' && classLevel >= 3) return 'bardExpertise'
  if (characterClass === 'rogue' && classLevel >= 1) return 'rogueExpertise'
  return null
}

export function getSkillProficiency(
  character: Pick<Character, 'level' | 'classLevels' | 'skillProficiencies' | 'classFeatures'>,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  skillId: SkillId,
): SkillProficiencyLevel {
  const classLevel = classLevelForFeatures(character, characterClass)
  const expKey = activeExpertiseChoiceKey(characterClass, classLevel)
  const choices = character.classFeatures?.choices ?? {}
  if (expKey && choices[expKey]?.includes(skillId)) {
    return 2
  }

  const explicit = character.skillProficiencies?.[skillId]
  if (explicit === 0 || explicit === 1 || explicit === 2) {
    return explicit
  }

  if (
    characterClass === 'monk' &&
    subclassId === 'drunkenMaster' &&
    classLevel >= 3 &&
    skillId === 'performance'
  ) {
    return 1
  }
  if (
    characterClass === 'fighter' &&
    subclassId === 'samurai' &&
    classLevel >= 3 &&
    choices.samuraiBonus?.[0] === skillId
  ) {
    return 1
  }

  return 0
}

export function computeSkillBonus(
  character: Pick<
    Character,
    'abilities' | 'level' | 'proficiencyBonus' | 'classLevels' | 'skillProficiencies' | 'classFeatures'
  >,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  skillId: SkillId,
): {
  total: number
  level: SkillProficiencyLevel
  passiveBonus: number
  tooltip: string
} {
  const meta = SKILL_BY_ID[skillId]
  const mod = abilityModifier(character.abilities[meta.ability])
  const prof = resolveProficiencyBonus(character)
  const level = getSkillProficiency(character, characterClass, subclassId, skillId)
  const classLevel = classLevelForFeatures(character, characterClass)
  const bardLevel =
    characterClass === 'bard' ? classLevel : (character.classLevels?.bard ?? 0)

  let profAdd = 0
  let passiveBonus = 0
  const parts = [`${formatSigned(mod)} ${meta.abilityShort}`]

  if (level === 2) {
    profAdd = prof * 2
    parts.push(`${formatSigned(profAdd)} Especialização`)
  } else if (level === 1) {
    profAdd = prof
    parts.push(`${formatSigned(profAdd)} Proficiência`)
  } else {
    const jackBonus = bardLevel >= 2 ? Math.floor(prof / 2) : 0
    const athleteApplies =
      characterClass === 'fighter' &&
      subclassId === 'champion' &&
      classLevel >= 7 &&
      (meta.ability === 'strength' || meta.ability === 'dexterity')
    const athleteBonus = athleteApplies ? Math.ceil(prof / 2) : 0

    if (athleteBonus > jackBonus && athleteBonus > 0) {
      passiveBonus = athleteBonus
      parts.push(`${formatSigned(passiveBonus)} Atleta Notável`)
    } else if (jackBonus > 0) {
      passiveBonus = jackBonus
      parts.push(`${formatSigned(passiveBonus)} Versatilidade`)
    }
  }

  let extraAdd = 0
  if (
    characterClass === 'fighter' &&
    subclassId === 'samurai' &&
    classLevel >= 7 &&
    skillId === 'persuasion'
  ) {
    const wisMod = abilityModifier(character.abilities.wisdom)
    if (wisMod !== 0) {
      extraAdd = wisMod
      parts.push(`${formatSigned(wisMod)} Cortesão Elegante`)
    }
  }

  const total = mod + profAdd + passiveBonus + extraAdd
  return {
    total,
    level,
    passiveBonus,
    tooltip: `${meta.label}: ${parts.join(' ')} = ${formatSigned(total)} · Clique: sem prof. → proficiente → especialização`,
  }
}

export function cycleSkillProficiency(
  character: Character,
  characterClass: CharacterClass,
  subclassId: SubclassId | undefined,
  skillId: SkillId,
): Character {
  const current = getSkillProficiency(character, characterClass, subclassId, skillId)
  const next: SkillProficiencyLevel = current === 0 ? 1 : current === 1 ? 2 : 0
  const nextSkills: Record<string, SkillProficiencyLevel> = {
    ...(character.skillProficiencies ?? {}),
    [skillId]: next,
  }

  const classLevel = classLevelForFeatures(character, characterClass)
  const expKey = activeExpertiseChoiceKey(characterClass, classLevel)
  let nextClassFeatures = character.classFeatures

  if (expKey) {
    const prevChoices = character.classFeatures.choices ?? {}
    const prevList = prevChoices[expKey] ?? []
    if (next === 2 && !prevList.includes(skillId)) {
      const feature = CLASS_FEATURE_CATALOG.find((f) => f.choiceKey === expKey)
      const cap = feature ? effectiveMaxChoices(feature, classLevel) : 2
      if (prevList.length < cap) {
        nextClassFeatures = {
          ...character.classFeatures,
          choices: { ...prevChoices, [expKey]: [...prevList, skillId] },
        }
      }
    } else if (next !== 2 && prevList.includes(skillId)) {
      nextClassFeatures = {
        ...character.classFeatures,
        choices: { ...prevChoices, [expKey]: prevList.filter((id) => id !== skillId) },
      }
    }
  }

  return {
    ...character,
    skillProficiencies: nextSkills,
    classFeatures: nextClassFeatures,
  }
}

/** Keep `skillProficiencies` aligned when Bard/Rogue expertise pills are edited in ClassSections. */
export function syncSkillsWithClassFeatures(
  prev: Character,
  nextFeatures: ClassFeatures,
  characterClass: CharacterClass,
): Record<string, SkillProficiencyLevel> | undefined {
  const classLevel = classLevelForFeatures(prev, characterClass)
  const expKey = activeExpertiseChoiceKey(characterClass, classLevel)
  if (!expKey) return prev.skillProficiencies

  const before = new Set((prev.classFeatures.choices?.[expKey] ?? []).filter(isSkillId))
  const after = new Set((nextFeatures.choices?.[expKey] ?? []).filter(isSkillId))
  if (before.size === after.size && [...before].every((id) => after.has(id))) {
    return prev.skillProficiencies
  }

  const nextSkills: Record<string, SkillProficiencyLevel> = {
    ...(prev.skillProficiencies ?? {}),
  }
  for (const id of after) {
    nextSkills[id] = 2
  }
  for (const id of before) {
    if (!after.has(id) && (nextSkills[id] ?? 2) === 2) {
      nextSkills[id] = 1
    }
  }
  return nextSkills
}
