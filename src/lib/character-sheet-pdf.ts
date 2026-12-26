import { PDFDocument, StandardFonts, rgb, type PDFForm } from 'pdf-lib'
import { ptDict } from '../i18n/pt'
import { racialTraitsFor } from '../data/race-traits'
import { getProfileById, type CharacterClass, type PlayerProfile, type SubclassId } from '../data/profiles'
import {
  effectiveSubclassId,
  normalizeAlignment,
  subclassOptionLabel,
} from '../data/subclasses'
import { abilityModifier, classLevelForFeatures, parseLevel, resolveFeatures, resolveWarlockFeatures } from './class-features'
import {
  computeSaveBonus,
  computeSkillBonus,
  formatSigned,
  getSkillProficiency,
  isSaveProficient,
  resolveProficiencyBonus,
  type AbilityKey,
  type SkillId,
} from './skills'
import { getSpellById } from './spells'
import type { Character } from '../types/character'

const TEMPLATE_URL = '/sheets/Ficha_Personagem_5E_PT-BR.pdf'

const HIT_DIE: Record<CharacterClass, number> = {
  wizard: 6,
  bard: 8,
  ranger: 10,
  fighter: 10,
  rogue: 8,
  monk: 8,
  warlock: 8,
}

const SPELL_ABILITY: Partial<Record<CharacterClass, string>> = {
  wizard: 'Inteligência',
  bard: 'Carisma',
  ranger: 'Sabedoria',
  warlock: 'Carisma',
}

const text = (n: number) => `Campo de Texto${n}`
const check = (n: number) => `Caixa de Seleção${n}`

const SAVE_FIELDS: { key: AbilityKey; bonus: number; check: number; short: string }[] = [
  { key: 'strength', bonus: 60, check: 0, short: 'FOR' },
  { key: 'dexterity', bonus: 61, check: 1, short: 'DES' },
  { key: 'constitution', bonus: 62, check: 2, short: 'CON' },
  { key: 'intelligence', bonus: 63, check: 3, short: 'INT' },
  { key: 'wisdom', bonus: 64, check: 4, short: 'SAB' },
  { key: 'charisma', bonus: 65, check: 5, short: 'CAR' },
]

/** Portuguese sheet lists skills in PT alphabetical order. */
const SKILL_FIELDS: { id: SkillId; bonus: number; check: number }[] = [
  { id: 'acrobatics', bonus: 66, check: 6 },
  { id: 'arcana', bonus: 67, check: 7 },
  { id: 'athletics', bonus: 68, check: 8 },
  { id: 'performance', bonus: 69, check: 9 },
  { id: 'deception', bonus: 70, check: 10 },
  { id: 'stealth', bonus: 71, check: 11 },
  { id: 'history', bonus: 72, check: 12 },
  { id: 'intimidation', bonus: 73, check: 13 },
  { id: 'insight', bonus: 74, check: 14 },
  { id: 'investigation', bonus: 75, check: 15 },
  { id: 'animalHandling', bonus: 76, check: 16 },
  { id: 'medicine', bonus: 77, check: 17 },
  { id: 'nature', bonus: 78, check: 18 },
  { id: 'perception', bonus: 79, check: 19 },
  { id: 'persuasion', bonus: 80, check: 20 },
  { id: 'sleightOfHand', bonus: 81, check: 21 },
  { id: 'religion', bonus: 82, check: 22 },
  { id: 'survival', bonus: 83, check: 23 },
]

const CANTRIP_FIELDS = [134, 135, 136, 137, 138, 139, 140, 141]

const SPELL_FIELDS: Record<number, number[]> = {
  1: [109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120],
  2: [121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133],
  3: [208, 207, 206, 205, 204, 203, 202, 201, 200, 199, 198, 197, 196],
  4: [195, 194, 193, 192, 191, 190, 189, 188, 187, 186, 185, 184, 183],
  5: [182, 181, 180, 179, 178, 177, 176, 175, 174],
  6: [173, 172, 171, 170, 169, 168, 167, 166, 165],
  7: [164, 163, 162, 161, 160, 159, 158, 157, 156],
  8: [155, 154, 153, 152, 151, 150, 149],
  9: [148, 147, 146, 145, 144, 143, 142],
}

const PREPARED_FIELDS: Record<number, number[]> = {
  1: [55, 53, 54, 33, 34, 35, 36, 37, 38, 39, 40, 41],
  2: [49, 48, 47, 46, 45, 44, 43, 32, 31, 30, 50, 51, 52],
  3: [110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122],
  4: [97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109],
  5: [74, 73, 61, 60, 59, 72, 71, 70, 69],
  6: [88, 89, 90, 91, 92, 93, 94, 95, 96],
  7: [79, 80, 81, 82, 83, 84, 85, 86, 87],
  8: [56, 57, 58, 75, 76, 77, 78],
  9: [62, 63, 64, 65, 66, 67, 68],
}

const SLOT_FIELDS: Record<number, { total: number; used: number }> = {
  1: { total: 104, used: 103 },
  2: { total: 105, used: 102 },
  3: { total: 92, used: 91 },
  4: { total: 97, used: 98 },
  5: { total: 106, used: 99 },
  6: { total: 93, used: 94 },
  7: { total: 95, used: 96 },
  8: { total: 108, used: 101 },
  9: { total: 107, used: 100 },
}

const FEATURES_PT = ptDict.features as Record<string, string>
const WIN_ANSI_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.split(''))

function winAnsi(textValue: string): string {
  const mapped = textValue
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—−]/g, '-')
    .replace(/[→⟶⇒]/g, '->')
    .replace(/[←⟵⇐]/g, '<-')
    .replace(/×/g, 'x')
    .replace(/·/g, '-')
    .replace(/…/g, '...')
    .replace(/•/g, '-')
  let out = ''
  for (const char of mapped) {
    const code = char.codePointAt(0) ?? 0
    if (
      code === 9 ||
      code === 10 ||
      code === 13 ||
      (code >= 32 && code <= 126) ||
      (code >= 160 && code <= 255) ||
      WIN_ANSI_EXTRA.has(char)
    ) {
      out += char
    }
  }
  return out
}

function signedOrRaw(value: string, fallback: number): string {
  const raw = value.trim()
  if (!raw) return formatSigned(fallback)
  if (/^[+-]/.test(raw)) return raw
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? formatSigned(n) : raw
}

function hitDice(character: Character, profile: PlayerProfile): string {
  const warlock = character.classLevels?.warlock ?? (profile.id === 'antunes' ? 1 : 0)
  if (warlock > 0 && profile.characterClass !== 'warlock') {
    const main = classLevelForFeatures(character, profile.characterClass)
    return `${main}d${HIT_DIE[profile.characterClass]} + ${warlock}d8`
  }
  return `${parseLevel(character.level)}d${HIT_DIE[profile.characterClass]}`
}

function subclassPt(character: Character, profile: PlayerProfile, warlockLevel: number): string {
  const main = subclassOptionLabel(
    profile.characterClass,
    effectiveSubclassId(character, profile, profile.characterClass),
  )
  if (warlockLevel > 0 && profile.characterClass !== 'warlock') {
    const patron = subclassOptionLabel('warlock', effectiveSubclassId(character, profile, 'warlock'))
    return [main, patron].filter(Boolean).join(' · ')
  }
  return main
}

/** Already reflected in scores, AC, speed, skills, HP, or spell slots. */
const PASSIVE_FEATURES = new Set([
  'ritualCasting',
  'jackOfAllTrades',
  'bardExpertise',
  'bardExpertise10',
  'rogueExpertise',
  'rogueExpertise6',
  'unarmoredDefenseMonk',
  'unarmoredMovement',
  'kiEmpoweredStrikes',
  'drunkenBonusProficiencies',
  'studentOfWar',
  'tough',
  'samuraiBonus',
  'temporalAwareness',
  'ironMind',
  'elegantCourtier',
  'pactMagic',
  'expandedSpellList',
  'gooExpandedSpells',
  'geniePatron',
  'gooPatron',
])

const PASSIVE_TRAITS = new Set([
  'Robustez Anã',
  'Tipo de Criatura',
  'Gatilho de Lebre',
  'Proteção Integrada',
  'Versátil',
  'Perícia',
  'Talento',
  'Versatilidade em Perícias',
  'Sentidos Aguçados',
  'Sentidos Leporinos',
])

function noteField(notes: string, label: string): string {
  const match = notes.match(new RegExp(`(?:^|\\n)\\s*${label}\\s*:\\s*([^\\n]+)`, 'i'))
  return match?.[1]?.trim() ?? ''
}

function stripAsides(value: string): string {
  return value
    .replace(/\s*\(([A-Z][A-Za-z'’.\-]*(?: [A-Za-z'’.\-]+)*)\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function isPassiveFeature(id: string): boolean {
  return id.startsWith('abilityScoreImprovement') || PASSIVE_FEATURES.has(id)
}

function isProficiencyTrait(name: string, textValue: string): boolean {
  if (PASSIVE_TRAITS.has(name)) return true
  return /idioma|language|treinamento|proficiência em ferramentas|festeiro|projeto especializado/i.test(
    `${name} ${textValue}`,
  )
}

function shortTrait(name: string, textValue: string): string {
  if (name === 'Visão no Escuro') {
    const range = textValue.match(/(\d+\s*m)/)
    return range ? `${name}: ${range[1]}` : name
  }
  if (/revelação celestial/i.test(name)) {
    return 'Revelação Celestial: ação bônus, 1 min, 1×/descanso longo. +prof de dano 1×/turno.'
  }
  if (/^escolha\b/i.test(textValue)) return ''
  return stripAsides(`${name}: ${textValue}`)
}

function classFeatureLines(character: Character, profile: PlayerProfile): string[] {
  const subclassId = effectiveSubclassId(character, profile, profile.characterClass)
  const level = classLevelForFeatures(character, profile.characterClass)
  const warlockLevel = character.classLevels?.warlock ?? (profile.id === 'antunes' ? 1 : 0)
  const warlockSubclass =
    warlockLevel > 0 && profile.characterClass !== 'warlock'
      ? effectiveSubclassId(character, profile, 'warlock')
      : undefined
  const features = [
    ...resolveFeatures(profile.characterClass, subclassId, level),
    ...(warlockLevel > 0 && profile.characterClass !== 'warlock'
      ? resolveWarlockFeatures(warlockLevel, warlockSubclass)
      : []),
  ]
  const choices = character.classFeatures.choices ?? {}
  const warlockNotes = character.classFeatures.warlockNotes?.trim() ?? ''
  const lines: string[] = []
  for (const feature of features) {
    if (isPassiveFeature(feature.id)) continue
    if (warlockNotes && (feature.id === 'eldritchInvocations' || feature.id === 'pactBoon')) continue
    if (feature.id === 'martialArts') {
      lines.push('Artes Marciais: 1 golpe desarmado como ação bônus')
      continue
    }
    const label = FEATURES_PT[feature.labelKey] ?? feature.labelKey
    const detail = feature.detailKey ? FEATURES_PT[feature.detailKey] ?? '' : ''
    let extra = ''
    if (feature.kind === 'choice' && feature.choiceKey) {
      const picked = (choices[feature.choiceKey] ?? [])
        .map((id) => feature.options?.find((option) => option.id === id)?.label ?? id)
        .filter(Boolean)
      if (feature.choiceKey === 'favoredEnemy' && character.classFeatures.favoredEnemyRaces?.trim()) {
        picked.push(`Humanoides (${character.classFeatures.favoredEnemyRaces.trim()})`)
      }
      extra = picked.join(', ')
    } else if (feature.kind === 'value' && feature.valueKey && feature.valueKey !== 'choices') {
      extra = String(character.classFeatures[feature.valueKey] ?? '').trim()
    }
    if (feature.id === 'bardicInspiration') {
      const die = character.classFeatures.bardicInspirationDie?.trim()
      const uses = character.classFeatures.bardicInspirationUses?.trim()
      extra = [die, uses ? `${uses} usos` : ''].filter(Boolean).join(', ')
    }
    if (feature.id === 'secondWind' && character.classFeatures.secondWind?.trim()) {
      extra = character.classFeatures.secondWind.trim()
    }
    if (feature.id === 'actionSurge' && character.classFeatures.actionSurgeUses?.trim()) {
      extra = `${character.classFeatures.actionSurgeUses.trim()} uso`
    }
    if (!extra && /^escolha\b/i.test(detail)) continue
    const head = stripAsides(extra ? `${label}: ${extra}` : label)
    const usefulDetail = extra || feature.kind === 'choice' ? '' : stripAsides(detail)
    lines.push(usefulDetail ? `${head}: ${usefulDetail}` : head)
  }
  const extraAttack = character.classFeatures.extraAttack?.trim()
  if (extraAttack) lines.push(`Ataque Extra: ${extraAttack}`)
  if (warlockNotes) {
    for (const raw of warlockNotes.split('\n')) {
      const line = raw
        .replace(/^[•\-–]\s*/, '')
        .replace(/\s*Lista:.*$/i, '')
        .trim()
      if (!line || /^patrono:/i.test(line)) continue
      lines.push(stripAsides(line))
    }
  }
  if (character.classFeatures.pactMagicSlots?.trim()) {
    lines.push(`Magia de pacto: ${character.classFeatures.pactMagicSlots.trim()}`)
  }
  return lines
}

function racialFeatureLines(character: Character): string[] {
  const race = racialTraitsFor(character.race, 'pt')
  if (!race) return []
  return race.traits
    .filter((trait) => !PASSIVE_TRAITS.has(trait.name) && !isProficiencyTrait(trait.name, trait.text))
    .map((trait) => shortTrait(trait.name, trait.text))
    .filter(Boolean)
}

function languagesFromNotes(notes: string): string {
  return notes.match(/Idiomas:\s*([^·\n]+)/i)?.[1]?.trim() ?? ''
}

function proficiencyLines(character: Character): string[] {
  const lines: string[] = []
  const languages = languagesFromNotes(character.notes) || noteField(character.notes, 'Idiomas')
  const tools = noteField(character.notes, 'Ferramentas')
  if (languages) lines.push(`Idiomas: ${languages}`)
  if (tools) lines.push(`Ferramentas: ${tools}`)
  const race = racialTraitsFor(character.race, 'pt')
  if (!race) return lines
  for (const trait of race.traits) {
    if (!isProficiencyTrait(trait.name, trait.text) || PASSIVE_TRAITS.has(trait.name)) continue
    if (/idioma/i.test(trait.name) && (languages || /^escolha\b|à sua escolha/i.test(trait.text))) continue
    const line = shortTrait(trait.name, trait.text)
    if (line) lines.push(line)
  }
  return lines
}

function looksLikeRules(line: string): boolean {
  if (/^[•\-–]/.test(line)) return true
  if (/aumento de atributo|bônus livre|atributos livres|bônus de atributo|conjunto \d/i.test(line)) return true
  if (/\b(CA|PV|Ki|CD)\b/.test(line)) return true
  if (
    /^(Monge|Ladino|Mago|Bardo|Guerreiro|Patrulheiro|Bruxo|Atributos|Salvaguardas|Perícias|Ferramentas|Idiomas|Patrono|Antecedente|Personalidade|Ideal|Vínculo|Fraqueza|Features|Aasimar|Mestre)\b/i.test(
      line,
    )
  ) {
    return true
  }
  return false
}

function storyFromNotes(notes: string): string {
  const history = notes.split(/Hist[oó]ria\s*:/i)[1]?.trim()
  if (history) return history
  const kept: string[] = []
  for (const raw of notes.split('\n')) {
    const line = raw.trim()
    if (!line || looksLikeRules(line)) continue
    kept.push(line)
  }
  return kept.join('\n')
}

function shortAttackNote(note: string): string {
  const clean = note.replace(/\s+/g, ' ').trim()
  if (clean.length <= 140) return clean
  return `${clean.slice(0, 137).replace(/\s+\S*$/, '')}...`
}

const ITEM_RULE = '------------------------------------------'

function joinRuled(lines: string[]): string {
  return lines.filter((line) => line.trim()).join(`\n${ITEM_RULE}\n`)
}

function spellNamePt(spell: Character['spells'][number]): string {
  const entry = spell.catalogId ? getSpellById(spell.catalogId) : undefined
  return entry?.name ?? spell.name
}

function setText(form: PDFForm, name: string, value: string) {
  form.getTextField(name).setText(winAnsi(value))
}

function setCheck(form: PDFForm, name: string, checked: boolean) {
  const field = form.getCheckBox(name)
  if (checked) field.check()
  else field.uncheck()
}

export async function buildCharacterSheetPdf(
  character: Character,
  profile: PlayerProfile,
  templateBytes?: Uint8Array,
): Promise<Uint8Array> {
  const bytes =
    templateBytes ?? new Uint8Array(await (await fetch(TEMPLATE_URL)).arrayBuffer())
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true })
  const form = doc.getForm()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const subclassId = effectiveSubclassId(character, profile, profile.characterClass) as SubclassId | undefined
  const warlockLevel = character.classLevels?.warlock ?? (profile.id === 'antunes' ? 1 : 0)
  const subclass = subclassPt(character, profile, warlockLevel)
  const name = character.name || profile.characterName
  const className = (character.class || profile.classLabel).trim()
  const classLine = [className, /\d/.test(className) ? '' : character.level, subclass].filter(Boolean).join(' ')

  setText(form, text(0), name)
  setText(form, text(84), name)
  setText(form, text(8), classLine)
  setText(form, text(9), character.background)
  setText(form, text(10), character.playerName || profile.playerName)
  setText(form, text(13), character.race)
  setText(form, text(12), normalizeAlignment(character.alignment))
  setText(form, text(28), formatSigned(resolveProficiencyBonus(character)))
  setText(form, text(25), character.armorClass)
  setText(form, text(23), signedOrRaw(character.initiative, abilityModifier(character.abilities.dexterity)))
  setText(form, text(24), character.speed)
  setText(form, text(42), character.hpMax)
  setText(form, text(40), '')
  setText(form, text(43), hitDice(character, profile))
  setText(form, text(44), hitDice(character, profile))

  const abilities: { key: AbilityKey; score: number; mod: number }[] = [
    { key: 'strength', score: 27, mod: 29 },
    { key: 'dexterity', score: 30, mod: 33 },
    { key: 'constitution', score: 32, mod: 31 },
    { key: 'intelligence', score: 35, mod: 34 },
    { key: 'wisdom', score: 36, mod: 39 },
    { key: 'charisma', score: 38, mod: 37 },
  ]
  for (const ability of abilities) {
    setText(form, text(ability.score), character.abilities[ability.key] || '10')
    setText(form, text(ability.mod), formatSigned(abilityModifier(character.abilities[ability.key])))
  }
  for (const save of SAVE_FIELDS) {
    const info = computeSaveBonus(character, profile.characterClass, subclassId, save.key, save.short)
    setText(form, text(save.bonus), formatSigned(info.total))
    setCheck(form, check(save.check), isSaveProficient(character, profile.characterClass, subclassId, save.key))
  }
  for (const skill of SKILL_FIELDS) {
    const info = computeSkillBonus(character, profile.characterClass, subclassId, skill.id)
    setText(form, text(skill.bonus), formatSigned(info.total))
    setCheck(form, check(skill.check), getSkillProficiency(character, profile.characterClass, subclassId, skill.id) > 0)
  }
  const perception = computeSkillBonus(character, profile.characterClass, subclassId, 'perception')
  setText(form, text(54), String(10 + perception.total))

  const attacks = character.attacks.filter((attack) => attack.name.trim())
  const weaponSlots = [
    [45, 48, 51],
    [46, 49, 52],
    [47, 50, 53],
  ] as const
  weaponSlots.forEach((slot, index) => {
    const attack = attacks[index]
    setText(form, text(slot[0]), attack?.name ?? '')
    setText(form, text(slot[1]), attack?.bonus ?? '')
    setText(form, text(slot[2]), attack ? [attack.damage, attack.damageType].filter(Boolean).join(' ') : '')
  })
  const attackNotes = attacks.slice(3).map((attack) => {
    const damage = [attack.damage, attack.damageType].filter(Boolean).join(' ')
    const line = `${attack.name} ${attack.bonus} ${damage}`.trim()
    const note = shortAttackNote(attack.notes)
    return note ? `${line} - ${note}` : line
  })
  setText(form, text(5), joinRuled(attackNotes))

  setText(form, text(55), character.currency.copper || '0')
  setText(form, text(57), character.currency.silver || '0')
  setText(form, text(58), character.currency.electrum || '0')
  setText(form, text(59), character.currency.gold || '0')
  setText(form, text(56), character.currency.platinum || '0')

  const equipment = character.inventory
    .filter((item) => item.name.trim())
    .map((item) => `${item.quantity ? `${item.quantity}x ` : ''}${item.name}`)
  setText(form, text(6), equipment.join('\n'))
  setText(
    form,
    text(16),
    character.magicItems
      .filter((item) => item.name.trim())
      .map((item) => item.name)
      .join('\n'),
  )

  const classLines = classFeatureLines(character, profile)
  const racialLines = racialFeatureLines(character)
  const pageOne = classLines.length > 16 ? classLines.slice(0, 16) : classLines
  const overflow = classLines.length > 16 ? classLines.slice(16) : []
  setText(form, text(14), joinRuled(pageOne))
  setText(form, text(15), joinRuled([...overflow, ...racialLines]))
  setText(form, text(7), proficiencyLines(character).join('\n'))
  setText(form, text(1), noteField(character.notes, 'Personalidade'))
  setText(form, text(2), noteField(character.notes, 'Ideal'))
  setText(form, text(3), noteField(character.notes, 'V[ií]nculo'))
  setText(form, text(4), noteField(character.notes, 'Fraqueza'))
  setText(form, text(17), storyFromNotes(character.notes))

  if (SPELL_ABILITY[profile.characterClass] || warlockLevel > 0) {
    setText(form, text(19), className)
    setText(form, text(20), SPELL_ABILITY[profile.characterClass] ?? SPELL_ABILITY.warlock ?? '')
    setText(form, text(21), character.spellSaveDC)
    setText(form, text(22), character.spellAttackBonus)
  }

  for (let level = 1; level <= 9; level++) {
    const slot = character.spellSlots[String(level)]
    const fields = SLOT_FIELDS[level]
    const total = Number.parseInt(slot?.total ?? '', 10)
    const used = Number.parseInt(slot?.used ?? '', 10)
    setText(form, text(fields.total), slot?.total ?? '')
    if (Number.isFinite(total)) {
      setText(form, text(fields.used), Number.isFinite(used) ? String(used) : '0')
    }
  }

  const byLevel = new Map<number, Character['spells']>()
  for (const spell of character.spells) {
    const level = spell.isCantrip ? 0 : Number.parseInt(spell.level, 10) || 0
    const list = byLevel.get(level) ?? []
    list.push(spell)
    byLevel.set(level, list)
  }
  for (const [index, spell] of (byLevel.get(0) ?? []).entries()) {
    if (CANTRIP_FIELDS[index] != null) setText(form, text(CANTRIP_FIELDS[index]), spellNamePt(spell))
  }
  for (let level = 1; level <= 9; level++) {
    const fields = SPELL_FIELDS[level] ?? []
    const checks = PREPARED_FIELDS[level] ?? []
    for (const [index, spell] of (byLevel.get(level) ?? []).entries()) {
      if (fields[index] != null) setText(form, text(fields[index]), spellNamePt(spell))
      if (checks[index] != null && spell.prepared) setCheck(form, check(checks[index]), true)
    }
  }

  for (const n of [6, 7, 14, 15, 16, 17]) {
    form.getTextField(text(n)).setFontSize(8)
  }
  form.getTextField(text(5)).setFontSize(attackNotes.length > 2 ? 6 : 7)
  form.updateFieldAppearances(font)
  const page = doc.getPages()[0]
  page.drawRectangle({
    x: 259,
    y: page.getHeight() - 244.4,
    width: 78,
    height: 6.2,
    color: rgb(1, 1, 1),
    borderWidth: 0,
  })
  return doc.save()
}

export async function downloadCharacterSheetPdf(character: Character): Promise<void> {
  const profile = getProfileById(character.profileId ?? '')
  if (!profile) throw new Error('Perfil não encontrado')
  const bytes = await buildCharacterSheetPdf(character, profile)
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const blob = new Blob([copy], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const slug = (character.name || profile.characterName).trim().replace(/\s+/g, '-').toLowerCase()
  link.href = url
  link.download = `${slug || 'personagem'}-ficha.pdf`
  link.click()
  URL.revokeObjectURL(url)
}
