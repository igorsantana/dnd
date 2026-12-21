import type { CharacterClass, SubclassId } from '../data/profiles'
import { CLASS_FEATURE_CATALOG } from '../data/class-features'
import {
  effectiveSubclassId,
  subclassDisplayLabel,
  type SubclassSelections,
} from '../data/subclasses'
import { getSpellById } from '../lib/spells'
import { normalizeFeatureChoices, normalizeFightingStyleId } from '../lib/class-features'

export interface Attack {
  id: string
  name: string
  bonus: string
  damage: string
  damageType: string
  notes: string
}

export interface MagicItem {
  id: string
  /** Catalog id when granted from the DM item list */
  catalogId?: string
  name: string
  description: string
  attuned: boolean
  /** Worn / currently equipped by the character */
  equipped: boolean
  /** Hidden from party bag (Saco do Boi) lists */
  personal?: boolean
}

export interface InventoryItem {
  id: string
  name: string
  quantity: string
  notes: string
  /** Hidden from party bag (Saco do Boi) lists */
  personal?: boolean
}

export interface Currency {
  copper: string
  silver: string
  electrum: string
  gold: string
  platinum: string
}

export type SkillProficiencyLevel = 0 | 1 | 2

export interface AbilityScores {
  strength: string
  dexterity: string
  constitution: string
  intelligence: string
  wisdom: string
  charisma: string
}

export interface Spell {
  id: string
  catalogId?: string
  name: string
  level: string
  school: string
  notes: string
  prepared: boolean
  isCantrip: boolean
}

export interface SpellSlotLevel {
  total: string
  used: string
}

export type SpellSlots = Record<string, SpellSlotLevel>

export interface ClassFeatures {
  fightingStyle?: string
  secondWind?: string
  actionSurgeUses?: string
  extraAttack?: string
  bardicInspirationDie?: string
  bardicInspirationUses?: string
  jackOfAllTrades?: string
  favoredEnemy?: string
  /** Typed races when "Humanoides (duas raças)" is chosen (kept out of choices.favoredEnemy). */
  favoredEnemyRaces?: string
  favoredTerrain?: string
  arcaneRecovery?: string
  spellbookNotes?: string
  ritualCasting?: boolean
  /** Pact Magic slots (warlock), separate from bard/wizard spell slots */
  pactMagicSlots?: string
  warlockPatron?: string
  warlockNotes?: string
  /** Multi-select feature choices keyed by feature choiceKey */
  choices?: Record<string, string[]>
  /** Manual overrides for auto-calculated stat boxes (keyed by feature id). Empty/missing = use computed value. */
  statOverrides?: Record<string, string>
}

/** Per-class levels for multiclass characters. Character.level is total level. */
export type ClassLevels = Partial<Record<CharacterClass | 'warlock', number>>

export interface LevelUpNoticePayload {
  characterName: string
  fromLevel: number
  toLevel: number
  additions: string[]
  leveledAt: string
}

export interface Character {
  id: string
  profileId?: string
  updatedAt: string
  name: string
  playerName: string
  class: string
  subclass: string
  race: string
  background: string
  level: string
  alignment: string
  abilities: AbilityScores
  /** Saving throw proficiencies; omitted keys fall back to 5e class/subclass defaults. */
  savingThrows?: Partial<Record<keyof AbilityScores, boolean>>
  /** Skill proficiency tier: 0 = none, 1 = proficient (+PB), 2 = expertise (+2×PB). */
  skillProficiencies?: Record<string, SkillProficiencyLevel>
  hpMax: string
  hpCurrent: string
  armorClass: string
  speed: string
  initiative: string
  proficiencyBonus: string
  spellAttackBonus: string
  spellSaveDC: string
  attacks: Attack[]
  magicItems: MagicItem[]
  currency: Currency
  inventory: InventoryItem[]
  notes: string
  spells: Spell[]
  spellSlots: SpellSlots
  classFeatures: ClassFeatures
  /** When set, feature resolution uses these instead of total character.level */
  classLevels?: ClassLevels
  /** Player-picked subclass per class (multiclass-safe). Missing class = profile default; '' = none. */
  subclassIds?: SubclassSelections
  /** Set by the DM: lets a player change subclass, race, background and alignment. */
  mechanicsUnlocked?: boolean
  /** Cloud-backed notice shown when the profile is opened (7 days) */
  levelUpNotice?: LevelUpNoticePayload | null
}

export function defaultSpellSlotsForClass(characterClass: CharacterClass): SpellSlots {
  switch (characterClass) {
    case 'wizard':
    case 'bard':
      return {
        '1': { total: '4', used: '0' },
        '2': { total: '3', used: '0' },
        '3': { total: '2', used: '0' },
      }
    case 'ranger':
      return {
        '1': { total: '4', used: '0' },
        '2': { total: '2', used: '0' },
      }
    case 'warlock':
      return {
        '3': { total: '2', used: '0' },
      }
    default:
      return {}
  }
}

export function defaultClassFeatures(characterClass: CharacterClass): ClassFeatures {
  switch (characterClass) {
    case 'wizard':
      return { ritualCasting: true, arcaneRecovery: '', spellbookNotes: '' }
    case 'bard':
      return { bardicInspirationDie: 'd8', bardicInspirationUses: '', jackOfAllTrades: '+1' }
    case 'ranger':
      return { favoredEnemy: '', favoredTerrain: '', fightingStyle: '' }
    case 'fighter':
      return {
        secondWind: '1d10+5',
        actionSurgeUses: '1',
        extraAttack: '2',
        fightingStyle: '',
      }
    case 'rogue':
      return {}
    case 'monk':
      return { extraAttack: '2' }
    case 'warlock':
      return {
        warlockPatron: 'O Grande Antigo (The Great Old One)',
        pactMagicSlots: '2 espaços de 3º nível (descanso curto)',
        warlockNotes: '',
      }
  }
}

export function createGuestCharacterPreset(profileId: string): Partial<Character> | null {
  if (profileId === 'leozin-ladino') {
    return {
      id: 'c0a1e021-7ad1-4000-8000-000000000006',
      profileId: 'leozin-ladino',
      name: 'Personagem do Leozin',
      playerName: 'Leozin',
      class: 'Ladino',
      subclass: '',
      race: '',
      background: 'Criminoso',
      level: '6',
      alignment: 'Neutro',
      abilities: {
        strength: '10',
        dexterity: '18',
        constitution: '14',
        intelligence: '13',
        wisdom: '12',
        charisma: '14',
      },
      hpMax: '45',
      hpCurrent: '45',
      armorClass: '16',
      speed: '30',
      initiative: '+4',
      proficiencyBonus: '+3',
      attacks: [
        {
          id: 'rogue-rapier-1',
          name: 'Rapieira (Acuidade)',
          bonus: '+7',
          damage: '1d8+4',
          damageType: 'Perfurante',
          notes: '+3d6 Ataque Furtivo (1×/turno com vantagem ou aliado a 1,5 m)',
        },
        {
          id: 'rogue-shortbow-1',
          name: 'Arco Curto',
          bonus: '+7',
          damage: '1d6+4',
          damageType: 'Perfurante',
          notes: 'Alcance 24/96 m · +3d6 Ataque Furtivo',
        },
        {
          id: 'rogue-dagger-1',
          name: 'Adaga (Mão Inábil / Arremesso)',
          bonus: '+7',
          damage: '1d4+4',
          damageType: 'Perfurante',
          notes: 'Leve, Acuidade, Arremesso (6/18 m)',
        },
      ],
      inventory: [
        {
          id: 'rogue-inv-1',
          name: 'Armadura de Couro Batido',
          quantity: '1',
          notes: 'CA 12 + DES (16)',
          personal: true,
        },
        {
          id: 'rogue-inv-2',
          name: 'Ferramentas de Ladrão',
          quantity: '1',
          notes: 'Proficiência dobrada (Especialização)',
          personal: true,
        },
        {
          id: 'rogue-inv-3',
          name: 'Rapieira & 2 Adagas',
          quantity: '1',
          notes: 'Armas de acuidade',
          personal: true,
        },
        {
          id: 'rogue-inv-4',
          name: 'Arco Curto + Aljava (20 flechas)',
          quantity: '1',
          notes: '',
          personal: true,
        },
        {
          id: 'rogue-inv-5',
          name: 'Pacote de Assaltante',
          quantity: '1',
          notes: 'Corda de seda, pé de cabra, lanterna coberta, estrepes',
          personal: true,
        },
      ],
      classFeatures: {
        choices: {
          rogueExpertise: ['stealth', 'sleightOfHand', 'perception', 'thievesTools'],
        },
      },
      notes:
        'Ladino Nível 6 (subclasse ainda em definição — recursos de arquétipo do 3º nível em aberto).\n• Ataque Furtivo: 3d6\n• Ação Ardilosa (ação bônus): Disparada, Desengajar ou Esconder-se\n• Esquiva Sobrenatural (reação): reduz o dano de um ataque que você vê pela metade\n• Especialização (4 escolhas): Furtividade, Prestidigitação, Percepção e Ferramentas de Ladrão.',
    }
  }

  if (profileId === 'akebono') {
    return {
      id: 'a4eb0b00-6060-4000-8000-000000000006',
      profileId: 'akebono',
      name: 'Akebono "Big Big"',
      playerName: 'Convidado',
      class: 'Monge',
      subclass: 'Caminho da Mão Aberta',
      race: 'Firbolg',
      background: 'Cozinheiro / Eremita',
      level: '6',
      alignment: 'Neutro e Bom',
      abilities: {
        strength: '14',
        dexterity: '18',
        constitution: '14',
        intelligence: '10',
        wisdom: '16',
        charisma: '10',
      },
      hpMax: '45',
      hpCurrent: '45',
      armorClass: '17',
      speed: '45',
      initiative: '+4',
      proficiencyBonus: '+3',
      attacks: [
        {
          id: 'monk-unarmed-1',
          name: 'Golpe Desarmado (Artes Marciais / Ki)',
          bonus: '+7',
          damage: '1d6+4',
          damageType: 'Concussão (Mágico)',
          notes: '2 ataques na ação + 1 golpe na ação bônus (ou 2 com Rajada de Golpes por 1 Ki)',
        },
        {
          id: 'monk-cauldron-1',
          name: 'Caldeirão Pesado / Bastão (Arma de Monge)',
          bonus: '+7',
          damage: '1d8+4',
          damageType: 'Concussão',
          notes: 'Versátil (1d8 com duas mãos / 1d6 com uma mão)',
        },
        {
          id: 'monk-dart-1',
          name: 'Dardo Arremessado',
          bonus: '+7',
          damage: '1d6+4',
          damageType: 'Perfurante',
          notes: 'Alcance 6/18 m',
        },
      ],
      inventory: [
        {
          id: 'monk-inv-1',
          name: 'Caldeirão de Ferro Amassado',
          quantity: '1',
          notes: 'Utensílio de cozinheiro e arma improvisada/bastão de monge',
          personal: true,
        },
        {
          id: 'monk-inv-2',
          name: 'Avental Pesado & Utensílios de Cozinha',
          quantity: '1',
          notes: 'Temperos, concha de ferro e ervas da montanha',
          personal: true,
        },
        {
          id: 'monk-inv-3',
          name: 'Dardos',
          quantity: '10',
          notes: '',
          personal: true,
        },
        {
          id: 'monk-inv-4',
          name: 'Pacote de Explorador',
          quantity: '1',
          notes: 'Mochila, saco de dormir, rações, cantil e 15 m de corda',
          personal: true,
        },
      ],
      classFeatures: {
        extraAttack: '2',
      },
      notes:
        'Monge Nível 6 — Caminho da Mão Aberta (Way of the Open Hand)\n• Defesa sem Armadura: CA 17 (10 + 4 DES + 3 SAB)\n• Movimento sem Armadura: +15 ft (Deslocamento total: 45 ft / 13,5 m)\n• Pontos de Ki: 6 (descanso curto/longo) · CD de Ki: 14 (8 + 3 prof + 3 SAB)\n• Rajada de Golpes (1 Ki): 2 golpes desarmados como ação bônus\n• Técnica da Mão Aberta (em cada acerto da Rajada): CD 14 DES ou fica Caído; CD 14 FOR ou empurrado 4,5 m; ou sem reações até seu próximo turno\n• Golpe Atordoante (1 Ki ao acertar): CD 14 CON ou fica Atordoado até o fim do seu próximo turno\n• Golpes Potencializados por Ki: ataques desarmados contam como mágicos\n• Integridade Corporal (ação, 1×/descanso longo): recupera 18 PV (3 × nível)\n• Defletir Projéteis (reação): reduz dano à distância em 1d10 + 10\n• Queda Lenta (reação): reduz dano de queda em 30.',
    }
  }

  if (profileId === 'tripp') {
    return {
      id: '7d199b00-6060-4000-8000-000000000006',
      profileId: 'tripp',
      name: 'Tripp von Aars',
      playerName: 'Convidado',
      class: 'Bruxo',
      subclass: 'O Grande Antigo (The Great Old One)',
      race: '',
      background: '',
      level: '6',
      alignment: '',
      abilities: {
        strength: '10',
        dexterity: '10',
        constitution: '10',
        intelligence: '10',
        wisdom: '10',
        charisma: '10',
      },
      hpMax: '',
      hpCurrent: '',
      armorClass: '',
      speed: '30',
      initiative: '',
      proficiencyBonus: '+3',
      spellAttackBonus: '',
      spellSaveDC: '',
      attacks: [],
      magicItems: [],
      inventory: [],
      spells: [],
      spellSlots: {
        '3': { total: '2', used: '0' },
      },
      classFeatures: {
        warlockPatron: 'O Grande Antigo (The Great Old One)',
        pactMagicSlots: '2 espaços de 3º nível (descanso curto)',
        warlockNotes: '',
      },
      notes: '',
    }
  }

  if (profileId === 'chucro') {
    return {
      id: 'c8bc2000-6060-4000-8000-000000000006',
      profileId: 'chucro',
      name: 'Chucro Buarque',
      playerName: 'Convidado',
      class: 'Monge',
      subclass: 'Caminho do Mestre Bêbado (Way of the Drunken Master)',
      race: 'Aasimar',
      background: '',
      level: '6',
      alignment: '',
      abilities: {
        strength: '10',
        dexterity: '10',
        constitution: '10',
        intelligence: '10',
        wisdom: '10',
        charisma: '10',
      },
      hpMax: '',
      hpCurrent: '',
      armorClass: '',
      speed: '45',
      initiative: '',
      proficiencyBonus: '+3',
      attacks: [],
      magicItems: [],
      inventory: [],
      classFeatures: {
        extraAttack: '2',
      },
      notes: '',
    }
  }

  return null
}

export function createEmptyCharacter(): Character {
  return {
    id: crypto.randomUUID(),
    updatedAt: new Date().toISOString(),
    name: '',
    playerName: '',
    class: '',
    subclass: '',
    race: '',
    background: '',
    level: '5',
    alignment: '',
    abilities: {
      strength: '10',
      dexterity: '10',
      constitution: '10',
      intelligence: '10',
      wisdom: '10',
      charisma: '10',
    },
    hpMax: '',
    hpCurrent: '',
    armorClass: '',
    speed: '30',
    initiative: '',
    proficiencyBonus: '+3',
    spellAttackBonus: '',
    spellSaveDC: '',
    attacks: [],
    magicItems: [],
    currency: {
      copper: '0',
      silver: '0',
      electrum: '0',
      gold: '0',
      platinum: '0',
    },
    inventory: [],
    notes: '',
    spells: [],
    spellSlots: {},
    classFeatures: {},
  }
}

function isLegacySpellAttackEntry(attack: Attack): boolean {
  const name = attack.name.trim().replace(/\s+/g, ' ').toUpperCase()
  return (
    name.includes('SPELL ATTACK') &&
    (name.includes('SAVE DC') || name.includes('SPELL SAVE'))
  )
}

function canonicalizeSpell(spell: Spell): Spell {
  if (!spell.catalogId) return spell
  const entry = getSpellById(spell.catalogId)
  if (!entry) return spell
  return {
    ...spell,
    name: entry.name,
    school: entry.school,
    level: String(entry.level),
    isCantrip: entry.level === 0,
  }
}

const TEXT_REPAIRS: Array<[RegExp, string]> = [
  [/Charlat\uFFFDo/g, 'Charlatão'],
  [/ala\uFFFDde/g, 'alaúde'],
  [/m\uFFFDgico/g, 'mágico'],
  [/at\uFFFD /g, 'até '],
  [/d\uFFFD pra/g, 'dá pra'],
  [/fuma\uFFFDa/g, 'fumaça'],
  [/Ilus\uFFFDo/g, 'Ilusão'],
  [/Disfar\uFFFDar-se/g, 'Disfarçar-se'],
  [/Sugest\uFFFDo/g, 'Sugestão'],
  [/Padr\uFFFDo/g, 'Padrão'],
  [/Hipn\uFFFDtico/g, 'Hipnótico'],
  [/Transmuta\uFFFD\uFFFDo/g, 'Transmutação'],
  [/Evoca\uFFFD\uFFFDo/g, 'Evocação'],
]

function repairCorruptedText(value: string | undefined): string {
  if (!value) return value ?? ''
  return TEXT_REPAIRS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value)
}

function repairMagicItems(items: MagicItem[] | undefined): MagicItem[] {
  return (items ?? []).map((item) => ({
    ...item,
    name: repairCorruptedText(item.name),
    description: repairCorruptedText(item.description),
    attuned: Boolean(item.attuned),
    equipped: Boolean(item.equipped),
    personal: Boolean(item.personal),
  }))
}

function repairInventoryItems(items: InventoryItem[] | undefined): InventoryItem[] {
  return (items ?? []).map((item) => ({
    ...item,
    name: repairCorruptedText(item.name),
    notes: repairCorruptedText(item.notes),
    quantity: item.quantity ?? '1',
    personal: Boolean(item.personal),
  }))
}

export function mergeCharacterDefaults(
  character: Character,
  characterClass: CharacterClass,
  classLabel: string,
  subclassLabel?: string,
  subclassId?: SubclassId,
): Character {
  const isGeraldo =
    character.profileId === 'antunes' ||
    (character.name?.trim().toLowerCase() === 'geraldo' &&
      character.playerName?.trim().toLowerCase() === 'antunes')
  const attacks = (character.attacks ?? []).filter((attack) => !isLegacySpellAttackEntry(attack))
  const existingChoices = { ...(character.classFeatures?.choices ?? {}) }
  const profileLike = {
    id: character.profileId ?? '',
    characterClass,
    subclassId,
    subclassLabel: subclassLabel ?? '',
  }
  const activeSubclassId = effectiveSubclassId(character, profileLike, characterClass)
  const warlockLevel =
    character.classLevels?.warlock ?? (character.profileId === 'antunes' ? 1 : 0)
  const resolvedSubclassLabel = subclassDisplayLabel(character, profileLike, warlockLevel)

  // Sync legacy fightingStyle scalar into choices if present
  const rawFightingStyle =
    existingChoices.fightingStyle?.[0] ?? character.classFeatures?.fightingStyle ?? ''
  const normalizedStyle = normalizeFightingStyleId(rawFightingStyle)
  if (normalizedStyle) {
    existingChoices.fightingStyle = [normalizedStyle]
  }

  const normalizedChoices = normalizeFeatureChoices(
    characterClass,
    activeSubclassId,
    character.level || '5',
    existingChoices,
    {
      favoredEnemy: character.classFeatures?.favoredEnemy,
      favoredTerrain: character.classFeatures?.favoredTerrain,
    },
  )

  const spells = (character.spells ?? []).map((spell) =>
    canonicalizeSpell({
      ...spell,
      name: repairCorruptedText(spell.name),
      school: repairCorruptedText(spell.school),
      notes: repairCorruptedText(spell.notes),
    }),
  )

  const favoredEnemyLabel =
    normalizedChoices.favoredEnemy
      ?.map((id) => {
        const feature = CLASS_FEATURE_CATALOG.find((f) => f.choiceKey === 'favoredEnemy')
        return feature?.options?.find((o) => o.id === id)?.label ?? id
      })
      .join(', ') ?? character.classFeatures?.favoredEnemy

  const favoredTerrainLabel =
    normalizedChoices.favoredTerrain
      ?.map((id) => {
        const feature = CLASS_FEATURE_CATALOG.find((f) => f.choiceKey === 'favoredTerrain')
        return feature?.options?.find((o) => o.id === id)?.label ?? id
      })
      .join(', ') ?? character.classFeatures?.favoredTerrain

  return {
    ...createEmptyCharacter(),
    ...character,
    class: classLabel?.trim() || character.class?.trim() || '',
    // Derived from profile/subclassIds so mangled cloud/free-text never sticks
    subclass:
      Object.keys(character.subclassIds ?? {}).length > 0
        ? resolvedSubclassLabel
        : resolvedSubclassLabel.trim() || character.subclass?.trim() || '',
    classLevels: character.classLevels,
    levelUpNotice: character.levelUpNotice ?? null,
    background: repairCorruptedText(character.background),
    notes: repairCorruptedText(character.notes),
    attacks,
    magicItems: repairMagicItems(character.magicItems),
    inventory: repairInventoryItems(character.inventory),
    spellAttackBonus: character.spellAttackBonus || (isGeraldo ? '+7' : ''),
    spellSaveDC: character.spellSaveDC || (isGeraldo ? '15' : ''),
    spells,
    spellSlots:
      character.spellSlots && Object.keys(character.spellSlots).length > 0
        ? character.spellSlots
        : defaultSpellSlotsForClass(characterClass),
    classFeatures: {
      ...defaultClassFeatures(characterClass),
      ...character.classFeatures,
      ...(normalizedStyle ? { fightingStyle: normalizedStyle } : {}),
      ...(favoredEnemyLabel ? { favoredEnemy: favoredEnemyLabel } : {}),
      ...(favoredTerrainLabel ? { favoredTerrain: favoredTerrainLabel } : {}),
      choices: normalizedChoices,
    },
  }
}
