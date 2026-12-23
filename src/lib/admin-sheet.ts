import type { Character } from '../types/character'
import {
  getProfileById,
  PLAYER_PROFILES,
  type CharacterClass,
  type PlayerProfile,
  type SubclassId,
} from '../data/profiles'
import { effectiveSubclassId, subclassDisplayLabel } from '../data/subclasses'
import { ABILITY_GROUPS, computeSaveBonus, computeSkillBonus, formatSigned, type SkillId } from './skills'

export interface SheetContext {
  character: Character
  profile: PlayerProfile
  characterClass: CharacterClass
  subclassId: SubclassId | undefined
  warlockLevel: number
  warlockSubclassId: SubclassId | undefined
}

export function findProfileFor(character: Character): PlayerProfile | undefined {
  return (
    (character.profileId ? getProfileById(character.profileId) : undefined) ??
    PLAYER_PROFILES.find(
      (entry) =>
        entry.characterName.toLowerCase() === character.name.trim().toLowerCase() &&
        entry.playerName.toLowerCase() === character.playerName.trim().toLowerCase(),
    )
  )
}

export function resolveSheetContext(character: Character): SheetContext | null {
  const profile = findProfileFor(character)
  if (!profile) return null
  const warlockLevel = character.classLevels?.warlock ?? (profile.id === 'antunes' ? 1 : 0)
  return {
    character,
    profile,
    characterClass: profile.characterClass,
    subclassId: effectiveSubclassId(character, profile, profile.characterClass),
    warlockLevel,
    warlockSubclassId:
      warlockLevel > 0 && profile.characterClass !== 'warlock'
        ? effectiveSubclassId(character, profile, 'warlock')
        : undefined,
  }
}

export function hpPercent(character: Character): number {
  const cur = Number.parseInt(character.hpCurrent, 10) || 0
  const max = Math.max(1, Number.parseInt(character.hpMax, 10) || 1)
  return Math.max(0, Math.min(100, Math.round((cur / max) * 100)))
}

export function passivePerception(ctx: SheetContext): number {
  return 10 + computeSkillBonus(ctx.character, ctx.characterClass, ctx.subclassId, 'perception').total
}

export function subclassLabelFor(ctx: SheetContext): string {
  return subclassDisplayLabel(ctx.character, ctx.profile, ctx.warlockLevel, true) || ctx.character.subclass
}

/** Proficient saves and skills (with expertise), for compact overview cards. */
export function proficiencySummary(ctx: SheetContext): {
  saves: string[]
  skills: { id: SkillId; label: string; total: number; expertise: boolean }[]
} {
  const saves: string[] = []
  const skills: { id: SkillId; label: string; total: number; expertise: boolean }[] = []
  for (const group of ABILITY_GROUPS) {
    const save = computeSaveBonus(ctx.character, ctx.characterClass, ctx.subclassId, group.key, group.short)
    if (save.proficient) saves.push(`${group.short} ${formatSigned(save.total)}`)
    for (const skill of group.skills) {
      const info = computeSkillBonus(ctx.character, ctx.characterClass, ctx.subclassId, skill.id)
      if (info.level > 0) {
        skills.push({ id: skill.id, label: skill.label, total: info.total, expertise: info.level === 2 })
      }
    }
  }
  return { saves, skills }
}
