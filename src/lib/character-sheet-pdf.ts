import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { ptDict } from '../i18n/pt'
import { racialTraitsFor } from '../data/race-traits'
import { getProfileById, type CharacterClass, type PlayerProfile, type SubclassId } from '../data/profiles'
import { subclassDisplayLabel, effectiveSubclassId } from '../data/subclasses'
import { isCasterClass } from './classes'
import { abilityModifier, classLevelForFeatures, parseLevel, resolveFeatures, resolveWarlockFeatures } from './class-features'
import {
  computeSaveBonus,
  computeSkillBonus,
  formatSigned,
  resolveProficiencyBonus,
  type AbilityKey,
  type SkillId,
} from './skills'
import { getSpellById } from './spells'
import type { Character } from '../types/character'

const PAGE_W = 595.28
const PAGE_H = 841.89
const MARGIN = 28
const INK = rgb(0.12, 0.1, 0.08)
const RULE = rgb(0.35, 0.28, 0.2)
const BOX = rgb(0.96, 0.94, 0.9)
const MUTED = rgb(0.35, 0.32, 0.28)

const HIT_DIE: Record<CharacterClass, number> = {
  wizard: 6,
  bard: 8,
  ranger: 10,
  fighter: 10,
  rogue: 8,
  monk: 8,
  warlock: 8,
}

const ABILITIES: { key: AbilityKey; label: string; short: string }[] = [
  { key: 'strength', label: 'FORÇA', short: 'FOR' },
  { key: 'dexterity', label: 'DESTREZA', short: 'DES' },
  { key: 'constitution', label: 'CONSTITUIÇÃO', short: 'CON' },
  { key: 'intelligence', label: 'INTELIGÊNCIA', short: 'INT' },
  { key: 'wisdom', label: 'SABEDORIA', short: 'SAB' },
  { key: 'charisma', label: 'CARISMA', short: 'CAR' },
]

/** Official PT sheet skill order. */
const SKILLS: { id: SkillId; label: string }[] = [
  { id: 'acrobatics', label: 'Acrobacia (Des)' },
  { id: 'animalHandling', label: 'Lidar com Animais (Sab)' },
  { id: 'arcana', label: 'Arcanismo (Int)' },
  { id: 'athletics', label: 'Atletismo (For)' },
  { id: 'deception', label: 'Enganação (Car)' },
  { id: 'history', label: 'História (Int)' },
  { id: 'insight', label: 'Intuição (Sab)' },
  { id: 'intimidation', label: 'Intimidação (Car)' },
  { id: 'investigation', label: 'Investigação (Int)' },
  { id: 'medicine', label: 'Medicina (Sab)' },
  { id: 'nature', label: 'Natureza (Int)' },
  { id: 'perception', label: 'Percepção (Sab)' },
  { id: 'performance', label: 'Atuação (Car)' },
  { id: 'persuasion', label: 'Persuasão (Car)' },
  { id: 'religion', label: 'Religião (Int)' },
  { id: 'sleightOfHand', label: 'Prestidigitação (Des)' },
  { id: 'stealth', label: 'Furtividade (Des)' },
  { id: 'survival', label: 'Sobrevivência (Sab)' },
]

const FEATURES_PT = ptDict.features as Record<string, string>

/** Characters Helvetica/WinAnsi can encode, plus the Latin-1 letters used in Portuguese. */
const WIN_ANSI_EXTRA = new Set(
  '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.split(''),
)

function winAnsi(text: string): string {
  const mapped = text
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
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code <= 126) || (code >= 160 && code <= 255) || WIN_ANSI_EXTRA.has(char)) {
      out += char
    }
  }
  return out
}

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = []
  for (const paragraph of winAnsi(text).split(/\n/)) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let current = ''
    for (const word of words) {
      const next = current ? `${current} ${word}` : word
      if (font.widthOfTextAtSize(next, size) <= width) current = next
      else {
        if (current) lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
  }
  return lines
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
  const level = parseLevel(character.level)
  return `${level}d${HIT_DIE[profile.characterClass]}`
}

function featureLines(character: Character, profile: PlayerProfile): string[] {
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
  const lines: string[] = []
  for (const feature of features) {
    if (feature.id === 'ritualCasting') continue
    const label = FEATURES_PT[feature.labelKey] ?? feature.labelKey
    const detail = feature.detailKey ? FEATURES_PT[feature.detailKey] : ''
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
    const bits = [label, extra, detail].filter(Boolean)
    lines.push(bits.join(' - '))
  }
  const race = racialTraitsFor(character.race, 'pt')
  if (race) {
    lines.push(`Traços raciais (${character.race}): ${race.info}`)
    for (const trait of race.traits) lines.push(`${trait.name}: ${trait.text}`)
  }
  if (character.classFeatures.warlockPatron?.trim()) {
    lines.push(`Patrono: ${character.classFeatures.warlockPatron.trim()}`)
  }
  if (character.classFeatures.pactMagicSlots?.trim()) {
    lines.push(`Magia de pacto: ${character.classFeatures.pactMagicSlots.trim()}`)
  }
  if (character.classFeatures.warlockNotes?.trim()) {
    lines.push(character.classFeatures.warlockNotes.trim())
  }
  if (character.classFeatures.spellbookNotes?.trim()) {
    lines.push(`Grimório: ${character.classFeatures.spellbookNotes.trim()}`)
  }
  return lines
}

function spellNamePt(spell: Character['spells'][number]): string {
  const entry = spell.catalogId ? getSpellById(spell.catalogId) : undefined
  return entry?.name ?? spell.name
}

class SheetPainter {
  page: PDFPage
  y = PAGE_H - MARGIN
  doc: PDFDocument
  font: PDFFont
  bold: PDFFont
  constructor(doc: PDFDocument, font: PDFFont, bold: PDFFont) {
    this.doc = doc
    this.font = font
    this.bold = bold
    this.page = doc.addPage([PAGE_W, PAGE_H])
  }

  newPage() {
    this.page = this.doc.addPage([PAGE_W, PAGE_H])
    this.y = PAGE_H - MARGIN
  }

  text(value: string, x: number, y: number, size: number, font = this.font, color = INK) {
    this.page.drawText(winAnsi(value), { x, y, size, font, color })
  }

  box(x: number, y: number, w: number, h: number) {
    this.page.drawRectangle({
      x,
      y,
      width: w,
      height: h,
      color: BOX,
      borderColor: RULE,
      borderWidth: 0.8,
    })
  }

  label(value: string, x: number, y: number) {
    this.text(value, x, y, 6.5, this.bold, MUTED)
  }
}

async function embedPortrait(doc: PDFDocument, src: string) {
  try {
    const res = await fetch(src)
    if (!res.ok) return null
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (src.endsWith('.jpg') || src.endsWith('.jpeg')) return doc.embedJpg(bytes)
    if (src.endsWith('.png')) return doc.embedPng(bytes)
    return null
  } catch {
    return null
  }
}

export async function buildCharacterSheetPdf(
  character: Character,
  profile: PlayerProfile,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(`${character.name || profile.characterName} - Ficha de Personagem`)
  doc.setAuthor('Passageiros do Boi Feroz')
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const paint = new SheetPainter(doc, font, bold)
  const subclassId = effectiveSubclassId(character, profile, profile.characterClass) as SubclassId | undefined
  const warlockLevel = character.classLevels?.warlock ?? (profile.id === 'antunes' ? 1 : 0)
  const subclass = subclassDisplayLabel(character, profile, warlockLevel, false)
  const prof = resolveProficiencyBonus(character)
  const name = character.name || profile.characterName
  const classLine = [character.class || profile.classLabel, character.level && `nível ${character.level}`, subclass]
    .filter(Boolean)
    .join(' · ')

  paint.text('FICHA DE PERSONAGEM', MARGIN, paint.y, 14, bold)
  paint.text('D&D 5e', PAGE_W - MARGIN - 42, paint.y, 10, bold, MUTED)
  paint.y -= 18

  const header = [
    ['NOME DO PERSONAGEM', name],
    ['CLASSE E NÍVEL', classLine],
    ['ANTECEDENTE', character.background],
    ['NOME DO JOGADOR', character.playerName || profile.playerName],
    ['RAÇA', character.race],
    ['ALINHAMENTO', character.alignment],
  ] as const
  const colW = (PAGE_W - MARGIN * 2 - 12) / 3
  header.forEach(([label, value], index) => {
    const col = index % 3
    const row = Math.floor(index / 3)
    const x = MARGIN + col * (colW + 6)
    const y = paint.y - row * 38
    paint.box(x, y - 28, colW, 34)
    paint.label(label, x + 4, y)
    const shown = value || '-'
    const size = bold.widthOfTextAtSize(winAnsi(shown), 9) > colW - 8 ? 7 : 9
    const lines = wrap(shown, bold, size, colW - 8).slice(0, 2)
    lines.forEach((line, lineIndex) => paint.text(line, x + 4, y - 13 - lineIndex * 9, size, bold))
  })
  paint.y -= 86

  const leftX = MARGIN
  const leftW = 168
  const midX = leftX + leftW + 8
  const midW = 196
  const rightX = midX + midW + 8
  const rightW = PAGE_W - MARGIN - rightX
  const top = paint.y

  ABILITIES.forEach((ability, index) => {
    const y = top - index * 52
    paint.box(leftX, y - 46, 52, 46)
    paint.label(ability.label, leftX + 4, y - 10)
    paint.text(character.abilities[ability.key] || '10', leftX + 14, y - 28, 14, bold)
    paint.text(formatSigned(abilityModifier(character.abilities[ability.key])), leftX + 16, y - 42, 9, bold)
    const save = computeSaveBonus(character, profile.characterClass, subclassId, ability.key, ability.short)
    paint.text(`${save.proficient ? '[x]' : '[ ]'} ${formatSigned(save.total)}`, leftX + 60, y - 28, 8)
  })
  paint.label('SALVAGUARDAS', leftX + 58, top + 2)

  let skillY = top - ABILITIES.length * 52 - 8
  paint.box(leftX, skillY - 18 * SKILLS.length - 16, leftW, 18 * SKILLS.length + 16)
  paint.label('PERÍCIAS', leftX + 4, skillY - 10)
  skillY -= 22
  for (const skill of SKILLS) {
    const info = computeSkillBonus(character, profile.characterClass, subclassId, skill.id)
    const mark = info.level === 2 ? '[E]' : info.level === 1 ? '[x]' : '[ ]'
    paint.text(`${mark} ${formatSigned(info.total)}  ${skill.label}`, leftX + 4, skillY, 7)
    skillY -= 12
  }
  const perception = computeSkillBonus(character, profile.characterClass, subclassId, 'perception')
  paint.y = skillY - 8
  paint.box(leftX, paint.y - 22, leftW, 22)
  paint.label('SABEDORIA PASSIVA (PERCEPÇÃO)', leftX + 4, paint.y - 8)
  paint.text(String(10 + perception.total), leftX + 4, paint.y - 18, 9, bold)

  const vitals: [string, string][] = [
    ['CA', character.armorClass || '-'],
    ['INICIATIVA', signedOrRaw(character.initiative, abilityModifier(character.abilities.dexterity))],
    ['DESLOCAMENTO', character.speed || '-'],
    ['PV MÁX.', character.hpMax || '-'],
    ['PV ATUAIS', character.hpCurrent || '-'],
    ['DADO DE VIDA', hitDice(character, profile)],
    ['PROFICIÊNCIA', formatSigned(prof)],
  ]
  vitals.forEach(([label, value], index) => {
    const col = index % 2
    const row = Math.floor(index / 2)
    const x = midX + col * ((midW - 6) / 2 + 6)
    const y = top - row * 36
    const w = (midW - 6) / 2
    paint.box(x, y - 28, w, 28)
    paint.label(label, x + 4, y - 9)
    paint.text(value, x + 4, y - 22, 10, bold)
  })

  let attackY = top - 4 * 36 - 8
  paint.label('ATAQUES E CONJURAÇÃO', midX, attackY)
  attackY -= 12
  paint.box(midX, attackY - 78, midW, 78)
  const attacks = character.attacks.filter((attack) => attack.name.trim()).slice(0, 5)
  if (attacks.length === 0) paint.text('-', midX + 4, attackY - 14, 8)
  attacks.forEach((attack, index) => {
    const damage = [attack.damage, attack.damageType].filter(Boolean).join(' ')
    paint.text(`${attack.name}  ${attack.bonus || ''}  ${damage}`.trim(), midX + 4, attackY - 12 - index * 13, 7.5)
  })

  const columnBottom = paint.y - 22
  let featureY = top
  paint.label('CARACTERÍSTICAS E TALENTOS', rightX, featureY)
  featureY -= 8
  paint.box(rightX, columnBottom, rightW, top - columnBottom)
  let cursor = featureY - 12
  const featureBottom = columnBottom + 6
  const lines = featureLines(character, profile)
  const overflow: string[] = []
  for (const line of lines) {
    const wrapped = wrap(line, font, 6.5, rightW - 10)
    for (const part of wrapped) {
      if (cursor < featureBottom) overflow.push(part)
      else {
        paint.text(part, rightX + 4, cursor, 6.5)
        cursor -= 8.5
      }
    }
  }

  paint.newPage()
  paint.text(name, MARGIN, paint.y, 12, bold)
  paint.y -= 16
  const portrait = await embedPortrait(doc, profile.image)
  if (portrait) {
    const size = 120
    paint.page.drawImage(portrait, {
      x: MARGIN,
      y: paint.y - size,
      width: size,
      height: size,
    })
  }
  const noteX = portrait ? MARGIN + 132 : MARGIN
  paint.label('HISTÓRIA DO PERSONAGEM / ANOTAÇÕES', noteX, paint.y)
  const notes = character.notes.trim() || '-'
  let noteY = paint.y - 14
  for (const line of wrap(notes, font, 8, PAGE_W - MARGIN - noteX)) {
    if (noteY < MARGIN + 20) break
    paint.text(line, noteX, noteY, 8)
    noteY -= 11
  }
  paint.y = Math.min(noteY, portrait ? paint.y - 132 : noteY) - 16

  const gear = [
    ...character.magicItems
      .filter((item) => item.name.trim())
      .map((item) => {
        const flags = [item.attuned ? 'sintonizado' : '', item.equipped ? 'equipado' : '', item.personal ? 'pessoal' : '']
          .filter(Boolean)
          .join(', ')
        return `${item.name}${flags ? ` (${flags})` : ''}${item.description ? ` - ${item.description}` : ''}`
      }),
    ...character.inventory
      .filter((item) => item.name.trim())
      .map((item) => `${item.quantity ? `${item.quantity}x ` : ''}${item.name}${item.notes ? ` - ${item.notes}` : ''}`),
  ]
  paint.label('EQUIPAMENTO', MARGIN, paint.y)
  paint.y -= 12
  const coins = character.currency
  paint.text(
    `PC ${coins.copper || 0}   PP ${coins.silver || 0}   PE ${coins.electrum || 0}   PO ${coins.gold || 0}   PL ${coins.platinum || 0}`,
    MARGIN,
    paint.y,
    8,
    bold,
  )
  paint.y -= 14
  for (const item of gear) {
    for (const line of wrap(item, font, 8, PAGE_W - MARGIN * 2)) {
      if (paint.y < MARGIN + 16) paint.newPage()
      paint.text(line, MARGIN, paint.y, 8)
      paint.y -= 11
    }
  }

  if (overflow.length > 0) {
    paint.y -= 8
    paint.label('CARACTERÍSTICAS E TALENTOS (CONTINUAÇÃO)', MARGIN, paint.y)
    paint.y -= 12
    for (const line of overflow) {
      if (paint.y < MARGIN + 16) paint.newPage()
      paint.text(line, MARGIN, paint.y, 7)
      paint.y -= 10
    }
  }

  const caster = isCasterClass(profile.characterClass) || warlockLevel > 0
  if (caster) {
    paint.newPage()
    paint.text(`${name} - MAGIAS`, MARGIN, paint.y, 12, bold)
    paint.y -= 18
    paint.text(
      `CD ${character.spellSaveDC || '-'}    ATAQUE MÁGICO ${character.spellAttackBonus || '-'}`,
      MARGIN,
      paint.y,
      9,
      bold,
    )
    paint.y -= 16
    const slots = Object.entries(character.spellSlots).sort(([a], [b]) => Number(a) - Number(b))
    if (slots.length > 0) {
      paint.text(
        slots.map(([level, slot]) => `${level}º: ${slot.total || 0} espaços`).join('    '),
        MARGIN,
        paint.y,
        8,
      )
      paint.y -= 16
    }
    const byLevel = new Map<number, string[]>()
    for (const spell of character.spells) {
      const level = spell.isCantrip ? 0 : Number.parseInt(spell.level, 10) || 0
      const list = byLevel.get(level) ?? []
      const prepared = spell.prepared ? ' (preparada)' : ''
      list.push(`${spellNamePt(spell)}${prepared}`)
      byLevel.set(level, list)
    }
    for (const level of [...byLevel.keys()].sort((a, b) => a - b)) {
      if (paint.y < MARGIN + 28) paint.newPage()
      paint.label(level === 0 ? 'TRUQUES' : `${level}º CÍRCULO`, MARGIN, paint.y)
      paint.y -= 12
      for (const spell of byLevel.get(level) ?? []) {
        if (paint.y < MARGIN + 14) paint.newPage()
        paint.text(spell, MARGIN + 8, paint.y, 8)
        paint.y -= 11
      }
      paint.y -= 4
    }
  }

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
