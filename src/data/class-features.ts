import { pick } from '../i18n'
import type { CharacterClass } from './profiles'
import type { SubclassId } from './profiles'

export type FeatureKind = 'info' | 'value' | 'choice'

export interface FeatureOption {
  id: string
  /** Canonical Portuguese label (what gets stored). */
  label: string
  /** English label for display when the UI language is EN. */
  labelEn?: string
}

/** Option text in the active UI language. */
export function featureOptionText(option: Pick<FeatureOption, 'label' | 'labelEn'>): string {
  return pick(option.label, option.labelEn ?? option.label)
}

export interface ClassFeatureDef {
  id: string
  characterClass: CharacterClass | 'warlock'
  subclassId?: SubclassId
  minLevel: number
  kind: FeatureKind
  /** i18n key under pt.features */
  labelKey: string
  detailKey?: string
  valueKey?: keyof import('../types/character').ClassFeatures
  choiceKey?: string
  maxChoices?: number
  options?: FeatureOption[]
  /** Hide from feature lists (ASI, Extra Attack as named feature, etc.) */
  hide?: boolean
}

export const FIGHTING_STYLES: FeatureOption[] = [
  { id: 'archery', label: 'Arqueiro', labelEn: 'Archery' },
  { id: 'defense', label: 'Defesa', labelEn: 'Defense' },
  { id: 'dueling', label: 'Duelista', labelEn: 'Dueling' },
  { id: 'greatWeapon', label: 'Combate com Arma Grande', labelEn: 'Great Weapon Fighting' },
  { id: 'protection', label: 'Proteção', labelEn: 'Protection' },
  { id: 'twoWeapon', label: 'Combate com Duas Armas', labelEn: 'Two-Weapon Fighting' },
]

export const BARD_EXPERTISE_SKILLS: FeatureOption[] = [
  { id: 'acrobatics', label: 'Acrobacia', labelEn: 'Acrobatics' },
  { id: 'animalHandling', label: 'Adestrar Animais', labelEn: 'Animal Handling' },
  { id: 'arcana', label: 'Arcanismo', labelEn: 'Arcana' },
  { id: 'athletics', label: 'Atletismo', labelEn: 'Athletics' },
  { id: 'deception', label: 'Enganação', labelEn: 'Deception' },
  { id: 'history', label: 'História', labelEn: 'History' },
  { id: 'insight', label: 'Intuição', labelEn: 'Insight' },
  { id: 'intimidation', label: 'Intimidação', labelEn: 'Intimidation' },
  { id: 'investigation', label: 'Investigação', labelEn: 'Investigation' },
  { id: 'medicine', label: 'Medicina', labelEn: 'Medicine' },
  { id: 'nature', label: 'Natureza', labelEn: 'Nature' },
  { id: 'perception', label: 'Percepção', labelEn: 'Perception' },
  { id: 'performance', label: 'Atuação', labelEn: 'Performance' },
  { id: 'persuasion', label: 'Persuasão', labelEn: 'Persuasion' },
  { id: 'religion', label: 'Religião', labelEn: 'Religion' },
  { id: 'sleightOfHand', label: 'Prestidigitação', labelEn: 'Sleight of Hand' },
  { id: 'stealth', label: 'Furtividade', labelEn: 'Stealth' },
  { id: 'survival', label: 'Sobrevivência', labelEn: 'Survival' },
]

export const SAMURAI_BONUS: FeatureOption[] = [
  { id: 'history', label: 'História', labelEn: 'History' },
  { id: 'insight', label: 'Intuição', labelEn: 'Insight' },
  { id: 'performance', label: 'Atuação', labelEn: 'Performance' },
  { id: 'persuasion', label: 'Persuasão', labelEn: 'Persuasion' },
  { id: 'language', label: 'Um idioma à escolha', labelEn: 'One language of your choice' },
]

export const RANGER_FAVORED_ENEMIES: FeatureOption[] = [
  { id: 'aberrations', label: 'Aberrações', labelEn: 'Aberrations' },
  { id: 'beasts', label: 'Feras', labelEn: 'Beasts' },
  { id: 'celestials', label: 'Celestiais', labelEn: 'Celestials' },
  { id: 'constructs', label: 'Constructos', labelEn: 'Constructs' },
  { id: 'dragons', label: 'Dragões', labelEn: 'Dragons' },
  { id: 'elementals', label: 'Elementais', labelEn: 'Elementals' },
  { id: 'fey', label: 'Fadas', labelEn: 'Fey' },
  { id: 'fiends', label: 'Demônios/Diabos', labelEn: 'Fiends' },
  { id: 'giants', label: 'Gigantes', labelEn: 'Giants' },
  { id: 'monstrosities', label: 'Monstruosidades', labelEn: 'Monstrosities' },
  { id: 'oozes', label: 'Limos', labelEn: 'Oozes' },
  { id: 'plants', label: 'Plantas', labelEn: 'Plants' },
  { id: 'undead', label: 'Mortos-vivos', labelEn: 'Undead' },
  { id: 'humanoids', label: 'Humanoides (duas raças)', labelEn: 'Humanoids (two races)' },
]

export const RANGER_TERRAINS: FeatureOption[] = [
  { id: 'arctic', label: 'Ártico', labelEn: 'Arctic' },
  { id: 'coast', label: 'Costa', labelEn: 'Coast' },
  { id: 'desert', label: 'Deserto', labelEn: 'Desert' },
  { id: 'forest', label: 'Floresta', labelEn: 'Forest' },
  { id: 'grassland', label: 'Planície', labelEn: 'Grassland' },
  { id: 'mountain', label: 'Montanha', labelEn: 'Mountain' },
  { id: 'swamp', label: 'Pântano', labelEn: 'Swamp' },
  { id: 'underdark', label: 'Underdark', labelEn: 'Underdark' },
]

export const BATTLE_MASTER_MANEUVERS: FeatureOption[] = [
  { id: 'commandersStrike', label: 'Ataque do Comandante', labelEn: "Commander's Strike" },
  { id: 'disarmingAttack', label: 'Ataque Desarmador', labelEn: 'Disarming Attack' },
  { id: 'distractingStrike', label: 'Golpe Distrativo', labelEn: 'Distracting Strike' },
  { id: 'evasiveFootwork', label: 'Pés Evasivos', labelEn: 'Evasive Footwork' },
  { id: 'feintingAttack', label: 'Ataque Fintado', labelEn: 'Feinting Attack' },
  { id: 'goadingAttack', label: 'Ataque Provocador', labelEn: 'Goading Attack' },
  { id: 'lungingAttack', label: 'Ataque Avançado', labelEn: 'Lunging Attack' },
  { id: 'maneuveringAttack', label: 'Ataque de Manobra', labelEn: 'Maneuvering Attack' },
  { id: 'menacingAttack', label: 'Ataque Amedrontador', labelEn: 'Menacing Attack' },
  { id: 'parry', label: 'Aparar', labelEn: 'Parry' },
  { id: 'precisionAttack', label: 'Ataque Preciso', labelEn: 'Precision Attack' },
  { id: 'pushingAttack', label: 'Ataque Empurrão', labelEn: 'Pushing Attack' },
  { id: 'rally', label: 'Reagrupar', labelEn: 'Rally' },
  { id: 'riposte', label: 'Ripostar', labelEn: 'Riposte' },
  { id: 'sweepingAttack', label: 'Ataque Amplificado', labelEn: 'Sweeping Attack' },
  { id: 'tripAttack', label: 'Ataque de Queda', labelEn: 'Trip Attack' },
]

export const ROGUE_EXPERTISE_SKILLS: FeatureOption[] = [
  ...BARD_EXPERTISE_SKILLS,
  { id: 'thievesTools', label: 'Ferramentas de Ladrão', labelEn: "Thieves' Tools" },
]

export const HUNTERS_PREY: FeatureOption[] = [
  { id: 'colossusSlayer', label: 'Matador de Colossos', labelEn: 'Colossus Slayer' },
  { id: 'giantKiller', label: 'Matador de Gigantes', labelEn: 'Giant Killer' },
  { id: 'hordeBreaker', label: 'Destruidor de Hordas', labelEn: 'Horde Breaker' },
]

export const DEFENSIVE_TACTICS: FeatureOption[] = [
  { id: 'escapeTheHorde', label: 'Fuga da Horda', labelEn: 'Escape the Horde' },
  { id: 'multiattackDefense', label: 'Defesa contra Multiataques', labelEn: 'Multiattack Defense' },
  { id: 'steelWill', label: 'Vontade de Aço', labelEn: 'Steel Will' },
]

function info(
  id: string,
  characterClass: ClassFeatureDef['characterClass'],
  subclassId: SubclassId,
  minLevel: number,
): ClassFeatureDef {
  return {
    id,
    characterClass,
    subclassId,
    minLevel,
    kind: 'info',
    labelKey: id,
    detailKey: `${id}Detail`,
  }
}

/** PHB/XGE subclasses added for subclass switching (features through level 7). */
const EXTRA_SUBCLASS_FEATURES: ClassFeatureDef[] = [
  info('evocationSavant', 'wizard', 'evocation', 2),
  info('sculptSpells', 'wizard', 'evocation', 2),
  info('potentCantrip', 'wizard', 'evocation', 6),
  info('divinationSavant', 'wizard', 'divination', 2),
  info('portent', 'wizard', 'divination', 2),
  info('expertDivination', 'wizard', 'divination', 6),

  info('loreBonusProficiencies', 'bard', 'lore', 3),
  info('cuttingWords', 'bard', 'lore', 3),
  info('additionalMagicalSecrets', 'bard', 'lore', 6),
  info('valorBonusProficiencies', 'bard', 'valor', 3),
  info('combatInspiration', 'bard', 'valor', 3),
  info('valorExtraAttack', 'bard', 'valor', 6),

  {
    id: 'huntersPrey',
    characterClass: 'ranger',
    subclassId: 'hunter',
    minLevel: 3,
    kind: 'choice',
    labelKey: 'huntersPrey',
    detailKey: 'huntersPreyDetail',
    choiceKey: 'huntersPrey',
    maxChoices: 1,
    options: HUNTERS_PREY,
  },
  {
    id: 'defensiveTactics',
    characterClass: 'ranger',
    subclassId: 'hunter',
    minLevel: 7,
    kind: 'choice',
    labelKey: 'defensiveTactics',
    detailKey: 'defensiveTacticsDetail',
    choiceKey: 'defensiveTactics',
    maxChoices: 1,
    options: DEFENSIVE_TACTICS,
  },
  info('rangersCompanion', 'ranger', 'beastMaster', 3),
  info('exceptionalTraining', 'ranger', 'beastMaster', 7),

  info('improvedCritical', 'fighter', 'champion', 3),
  info('remarkableAthlete', 'fighter', 'champion', 7),

  info('fastHands', 'rogue', 'thief', 3),
  info('secondStoryWork', 'rogue', 'thief', 3),
  info('assassinBonusProficiencies', 'rogue', 'assassin', 3),
  info('assassinate', 'rogue', 'assassin', 3),
  info('fancyFootwork', 'rogue', 'swashbuckler', 3),
  info('rakishAudacity', 'rogue', 'swashbuckler', 3),

  info('shadowArts', 'monk', 'shadow', 3),
  info('shadowStep', 'monk', 'shadow', 6),

  info('archfeyExpandedSpells', 'warlock', 'archfey', 1),
  info('feyPresence', 'warlock', 'archfey', 1),
  info('mistyEscape', 'warlock', 'archfey', 6),
  info('fiendExpandedSpells', 'warlock', 'fiend', 1),
  info('darkOnesBlessing', 'warlock', 'fiend', 1),
  info('darkOnesOwnLuck', 'warlock', 'fiend', 6),
  info('elementalGift', 'warlock', 'genie', 6),
]

/** Catalog of features. Hidden entries exist for completeness but are filtered out. */
export const CLASS_FEATURE_CATALOG: ClassFeatureDef[] = [
  // --- Bard ---
  {
    id: 'bardicInspiration',
    characterClass: 'bard',
    minLevel: 1,
    kind: 'info',
    labelKey: 'bardicInspiration',
    detailKey: 'bardicInspirationDetail',
  },
  {
    id: 'jackOfAllTrades',
    characterClass: 'bard',
    minLevel: 2,
    kind: 'info',
    labelKey: 'jackOfAllTrades',
    detailKey: 'jackOfAllTradesDetail',
  },
  {
    id: 'songOfRest',
    characterClass: 'bard',
    minLevel: 2,
    kind: 'info',
    labelKey: 'songOfRest',
    detailKey: 'songOfRestDetail',
  },
  {
    id: 'bardExpertise',
    characterClass: 'bard',
    minLevel: 3,
    kind: 'choice',
    labelKey: 'bardExpertise',
    detailKey: 'bardExpertiseDetail',
    choiceKey: 'bardExpertise',
    maxChoices: 2,
    options: BARD_EXPERTISE_SKILLS,
  },
  {
    id: 'fontOfInspiration',
    characterClass: 'bard',
    minLevel: 5,
    kind: 'info',
    labelKey: 'fontOfInspiration',
    detailKey: 'fontOfInspirationDetail',
  },
  {
    id: 'silverTongue',
    characterClass: 'bard',
    subclassId: 'eloquence',
    minLevel: 3,
    kind: 'info',
    labelKey: 'silverTongue',
    detailKey: 'silverTongueDetail',
  },
  {
    id: 'unsettlingWords',
    characterClass: 'bard',
    subclassId: 'eloquence',
    minLevel: 3,
    kind: 'info',
    labelKey: 'unsettlingWords',
    detailKey: 'unsettlingWordsDetail',
  },

  // --- Fighter shared ---
  {
    id: 'fightingStyleFighter',
    characterClass: 'fighter',
    minLevel: 1,
    kind: 'choice',
    labelKey: 'fightingStyle',
    choiceKey: 'fightingStyle',
    maxChoices: 1,
    options: FIGHTING_STYLES,
  },
  {
    id: 'secondWind',
    characterClass: 'fighter',
    minLevel: 1,
    kind: 'info',
    labelKey: 'secondWind',
    detailKey: 'secondWindDetail',
  },
  {
    id: 'actionSurge',
    characterClass: 'fighter',
    minLevel: 2,
    kind: 'info',
    labelKey: 'actionSurge',
    detailKey: 'actionSurgeDetail',
  },

  // Battle Master
  {
    id: 'combatSuperiority',
    characterClass: 'fighter',
    subclassId: 'battleMaster',
    minLevel: 3,
    kind: 'info',
    labelKey: 'combatSuperiority',
    detailKey: 'combatSuperiorityDetail',
  },
  {
    id: 'battleMasterManeuvers',
    characterClass: 'fighter',
    subclassId: 'battleMaster',
    minLevel: 3,
    kind: 'choice',
    labelKey: 'battleMasterManeuvers',
    detailKey: 'battleMasterManeuversDetail',
    choiceKey: 'battleMasterManeuvers',
    maxChoices: 3,
    options: BATTLE_MASTER_MANEUVERS,
  },
  {
    id: 'studentOfWar',
    characterClass: 'fighter',
    subclassId: 'battleMaster',
    minLevel: 3,
    kind: 'info',
    labelKey: 'studentOfWar',
    detailKey: 'studentOfWarDetail',
  },
  {
    id: 'tough',
    characterClass: 'fighter',
    subclassId: 'battleMaster',
    minLevel: 1,
    kind: 'info',
    labelKey: 'tough',
    detailKey: 'toughDetail',
  },

  // Samurai
  {
    id: 'samuraiBonus',
    characterClass: 'fighter',
    subclassId: 'samurai',
    minLevel: 3,
    kind: 'choice',
    labelKey: 'samuraiBonus',
    detailKey: 'samuraiBonusDetail',
    choiceKey: 'samuraiBonus',
    maxChoices: 1,
    options: SAMURAI_BONUS,
  },
  {
    id: 'fightingSpirit',
    characterClass: 'fighter',
    subclassId: 'samurai',
    minLevel: 3,
    kind: 'info',
    labelKey: 'fightingSpirit',
    detailKey: 'fightingSpiritDetail',
  },

  // --- Wizard ---
  {
    id: 'arcaneRecovery',
    characterClass: 'wizard',
    minLevel: 1,
    kind: 'value',
    labelKey: 'arcaneRecovery',
    valueKey: 'arcaneRecovery',
  },
  {
    id: 'ritualCasting',
    characterClass: 'wizard',
    minLevel: 1,
    kind: 'info',
    labelKey: 'ritualCasting',
  },
  {
    id: 'arcaneWard',
    characterClass: 'wizard',
    subclassId: 'abjuration',
    minLevel: 2,
    kind: 'info',
    labelKey: 'arcaneWard',
    detailKey: 'arcaneWardDetail',
  },
  {
    id: 'adjustDensity',
    characterClass: 'wizard',
    subclassId: 'graviturgy',
    minLevel: 2,
    kind: 'info',
    labelKey: 'adjustDensity',
    detailKey: 'adjustDensityDetail',
  },
  {
    id: 'chronalShift',
    characterClass: 'wizard',
    subclassId: 'chronurgy',
    minLevel: 2,
    kind: 'info',
    labelKey: 'chronalShift',
    detailKey: 'chronalShiftDetail',
  },
  {
    id: 'temporalAwareness',
    characterClass: 'wizard',
    subclassId: 'chronurgy',
    minLevel: 2,
    kind: 'info',
    labelKey: 'temporalAwareness',
    detailKey: 'temporalAwarenessDetail',
  },

  // --- Ranger ---
  {
    id: 'favoredEnemy',
    characterClass: 'ranger',
    minLevel: 1,
    kind: 'choice',
    labelKey: 'favoredEnemy',
    detailKey: 'favoredEnemyDetail',
    choiceKey: 'favoredEnemy',
    maxChoices: 1,
    options: RANGER_FAVORED_ENEMIES,
  },
  {
    id: 'naturalExplorer',
    characterClass: 'ranger',
    minLevel: 1,
    kind: 'choice',
    labelKey: 'favoredTerrain',
    detailKey: 'favoredTerrainDetail',
    choiceKey: 'favoredTerrain',
    maxChoices: 1,
    options: RANGER_TERRAINS,
  },
  {
    id: 'fightingStyleRanger',
    characterClass: 'ranger',
    minLevel: 2,
    kind: 'choice',
    labelKey: 'fightingStyle',
    choiceKey: 'fightingStyle',
    maxChoices: 1,
    options: FIGHTING_STYLES.filter((o) =>
      ['archery', 'defense', 'dueling', 'twoWeapon'].includes(o.id),
    ),
  },
  {
    id: 'primevalAwareness',
    characterClass: 'ranger',
    minLevel: 3,
    kind: 'info',
    labelKey: 'primevalAwareness',
    detailKey: 'primevalAwarenessDetail',
  },
  {
    id: 'dreadAmbusher',
    characterClass: 'ranger',
    subclassId: 'gloomStalker',
    minLevel: 3,
    kind: 'info',
    labelKey: 'dreadAmbusher',
    detailKey: 'dreadAmbusherDetail',
  },
  {
    id: 'umbralSight',
    characterClass: 'ranger',
    subclassId: 'gloomStalker',
    minLevel: 3,
    kind: 'info',
    labelKey: 'umbralSight',
    detailKey: 'umbralSightDetail',
  },
  {
    id: 'gloomStalkerMagic',
    characterClass: 'ranger',
    subclassId: 'gloomStalker',
    minLevel: 3,
    kind: 'info',
    labelKey: 'gloomStalkerMagic',
    detailKey: 'gloomStalkerMagicDetail',
  },

  // --- Level 6+ progression (party-relevant features) ---
  {
    id: 'countercharm',
    characterClass: 'bard',
    minLevel: 6,
    kind: 'info',
    labelKey: 'countercharm',
    detailKey: 'countercharmDetail',
  },
  {
    id: 'unfailingInspiration',
    characterClass: 'bard',
    subclassId: 'eloquence',
    minLevel: 6,
    kind: 'info',
    labelKey: 'unfailingInspiration',
    detailKey: 'unfailingInspirationDetail',
  },
  {
    id: 'universalSpeech',
    characterClass: 'bard',
    subclassId: 'eloquence',
    minLevel: 6,
    kind: 'info',
    labelKey: 'universalSpeech',
    detailKey: 'universalSpeechDetail',
  },
  {
    id: 'projectedWard',
    characterClass: 'wizard',
    subclassId: 'abjuration',
    minLevel: 6,
    kind: 'info',
    labelKey: 'projectedWard',
    detailKey: 'projectedWardDetail',
  },
  {
    id: 'gravityWell',
    characterClass: 'wizard',
    subclassId: 'graviturgy',
    minLevel: 6,
    kind: 'info',
    labelKey: 'gravityWell',
    detailKey: 'gravityWellDetail',
  },
  {
    id: 'momentaryStasis',
    characterClass: 'wizard',
    subclassId: 'chronurgy',
    minLevel: 6,
    kind: 'info',
    labelKey: 'momentaryStasis',
    detailKey: 'momentaryStasisDetail',
  },
  {
    id: 'abilityScoreImprovement6',
    characterClass: 'fighter',
    minLevel: 6,
    kind: 'info',
    labelKey: 'abilityScoreImprovement',
    detailKey: 'abilityScoreImprovementDetail',
  },
  {
    id: 'favoredEnemy6',
    characterClass: 'ranger',
    minLevel: 6,
    kind: 'info',
    labelKey: 'favoredEnemyUpgrade',
    detailKey: 'favoredEnemyUpgradeDetail',
  },
  {
    id: 'naturalExplorer6',
    characterClass: 'ranger',
    minLevel: 6,
    kind: 'info',
    labelKey: 'favoredTerrainUpgrade',
    detailKey: 'favoredTerrainUpgradeDetail',
  },
  {
    id: 'bardExpertise10',
    characterClass: 'bard',
    minLevel: 10,
    kind: 'info',
    labelKey: 'bardExpertiseUpgrade',
    detailKey: 'bardExpertiseUpgradeDetail',
  },
  {
    id: 'improvedCombatSuperiority',
    characterClass: 'fighter',
    subclassId: 'battleMaster',
    minLevel: 10,
    kind: 'info',
    labelKey: 'improvedCombatSuperiority',
    detailKey: 'improvedCombatSuperiorityDetail',
  },
  {
    id: 'elegantCourtier',
    characterClass: 'fighter',
    subclassId: 'samurai',
    minLevel: 7,
    kind: 'info',
    labelKey: 'elegantCourtier',
    detailKey: 'elegantCourtierDetail',
  },
  {
    id: 'ironMind',
    characterClass: 'ranger',
    subclassId: 'gloomStalker',
    minLevel: 7,
    kind: 'info',
    labelKey: 'ironMind',
    detailKey: 'ironMindDetail',
  },
  {
    id: 'improvedAbjuration',
    characterClass: 'wizard',
    subclassId: 'abjuration',
    minLevel: 10,
    kind: 'info',
    labelKey: 'improvedAbjuration',
    detailKey: 'improvedAbjurationDetail',
  },
  {
    id: 'violentAttraction',
    characterClass: 'wizard',
    subclassId: 'graviturgy',
    minLevel: 10,
    kind: 'info',
    labelKey: 'violentAttraction',
    detailKey: 'violentAttractionDetail',
  },
  {
    id: 'arcaneAbeyance',
    characterClass: 'wizard',
    subclassId: 'chronurgy',
    minLevel: 10,
    kind: 'info',
    labelKey: 'arcaneAbeyance',
    detailKey: 'arcaneAbeyanceDetail',
  },

  // --- Warlock (Geraldo: Bardo 5 / Bruxo 1, Gênio Ar/Djinni, 2014) ---
  {
    id: 'pactMagic',
    characterClass: 'warlock',
    minLevel: 1,
    kind: 'info',
    labelKey: 'pactMagic',
    detailKey: 'pactMagicDetail',
  },
  {
    id: 'geniePatron',
    characterClass: 'warlock',
    subclassId: 'genie',
    minLevel: 1,
    kind: 'info',
    labelKey: 'geniePatron',
    detailKey: 'geniePatronDetail',
  },
  {
    id: 'expandedSpellList',
    characterClass: 'warlock',
    subclassId: 'genie',
    minLevel: 1,
    kind: 'info',
    labelKey: 'expandedSpellList',
    detailKey: 'expandedSpellListDetail',
  },
  {
    id: 'geniesVessel',
    characterClass: 'warlock',
    subclassId: 'genie',
    minLevel: 1,
    kind: 'info',
    labelKey: 'geniesVessel',
    detailKey: 'geniesVesselDetail',
  },
  {
    id: 'geniesWrath',
    characterClass: 'warlock',
    subclassId: 'genie',
    minLevel: 1,
    kind: 'info',
    labelKey: 'geniesWrath',
    detailKey: 'geniesWrathDetail',
  },
  {
    id: 'bottledRespite',
    characterClass: 'warlock',
    subclassId: 'genie',
    minLevel: 1,
    kind: 'info',
    labelKey: 'bottledRespite',
    detailKey: 'bottledRespiteDetail',
  },

  // --- Warlock: O Grande Antigo (The Great Old One, levels 1–6) ---
  {
    id: 'gooPatron',
    characterClass: 'warlock',
    subclassId: 'greatOldOne',
    minLevel: 1,
    kind: 'info',
    labelKey: 'gooPatron',
    detailKey: 'gooPatronDetail',
  },
  {
    id: 'gooExpandedSpells',
    characterClass: 'warlock',
    subclassId: 'greatOldOne',
    minLevel: 1,
    kind: 'info',
    labelKey: 'gooExpandedSpells',
    detailKey: 'gooExpandedSpellsDetail',
  },
  {
    id: 'awakenedMind',
    characterClass: 'warlock',
    subclassId: 'greatOldOne',
    minLevel: 1,
    kind: 'info',
    labelKey: 'awakenedMind',
    detailKey: 'awakenedMindDetail',
  },
  {
    id: 'eldritchInvocations',
    characterClass: 'warlock',
    minLevel: 2,
    kind: 'info',
    labelKey: 'eldritchInvocations',
    detailKey: 'eldritchInvocationsDetail',
  },
  {
    id: 'pactBoon',
    characterClass: 'warlock',
    minLevel: 3,
    kind: 'info',
    labelKey: 'pactBoon',
    detailKey: 'pactBoonDetail',
  },
  {
    id: 'entropicWard',
    characterClass: 'warlock',
    subclassId: 'greatOldOne',
    minLevel: 6,
    kind: 'info',
    labelKey: 'entropicWard',
    detailKey: 'entropicWardDetail',
  },

  // --- Rogue (Ladino, base class features through level 6, no subclass) ---
  {
    id: 'sneakAttack',
    characterClass: 'rogue',
    minLevel: 1,
    kind: 'info',
    labelKey: 'sneakAttack',
    detailKey: 'sneakAttackDetail',
  },
  {
    id: 'rogueExpertise',
    characterClass: 'rogue',
    minLevel: 1,
    kind: 'choice',
    labelKey: 'rogueExpertise',
    detailKey: 'rogueExpertiseDetail',
    choiceKey: 'rogueExpertise',
    maxChoices: 2,
    options: ROGUE_EXPERTISE_SKILLS,
  },
  {
    id: 'thievesCant',
    characterClass: 'rogue',
    minLevel: 1,
    kind: 'info',
    labelKey: 'thievesCant',
    detailKey: 'thievesCantDetail',
  },
  {
    id: 'cunningAction',
    characterClass: 'rogue',
    minLevel: 2,
    kind: 'info',
    labelKey: 'cunningAction',
    detailKey: 'cunningActionDetail',
  },
  {
    id: 'uncannyDodge',
    characterClass: 'rogue',
    minLevel: 5,
    kind: 'info',
    labelKey: 'uncannyDodge',
    detailKey: 'uncannyDodgeDetail',
  },
  {
    id: 'rogueExpertise6',
    characterClass: 'rogue',
    minLevel: 6,
    kind: 'info',
    labelKey: 'rogueExpertiseUpgrade',
    detailKey: 'rogueExpertiseUpgradeDetail',
  },

  // --- Monk (Monge — Caminho da Mão Aberta / Way of the Open Hand, level 6) ---
  {
    id: 'unarmoredDefenseMonk',
    characterClass: 'monk',
    minLevel: 1,
    kind: 'info',
    labelKey: 'unarmoredDefenseMonk',
    detailKey: 'unarmoredDefenseMonkDetail',
  },
  {
    id: 'martialArts',
    characterClass: 'monk',
    minLevel: 1,
    kind: 'info',
    labelKey: 'martialArts',
    detailKey: 'martialArtsDetail',
  },
  {
    id: 'kiPoints',
    characterClass: 'monk',
    minLevel: 2,
    kind: 'info',
    labelKey: 'kiPoints',
    detailKey: 'kiPointsDetail',
  },
  {
    id: 'unarmoredMovement',
    characterClass: 'monk',
    minLevel: 2,
    kind: 'info',
    labelKey: 'unarmoredMovement',
    detailKey: 'unarmoredMovementDetail',
  },
  {
    id: 'deflectMissiles',
    characterClass: 'monk',
    minLevel: 3,
    kind: 'info',
    labelKey: 'deflectMissiles',
    detailKey: 'deflectMissilesDetail',
  },
  {
    id: 'openHandTechnique',
    characterClass: 'monk',
    subclassId: 'openHand',
    minLevel: 3,
    kind: 'info',
    labelKey: 'openHandTechnique',
    detailKey: 'openHandTechniqueDetail',
  },
  {
    id: 'slowFall',
    characterClass: 'monk',
    minLevel: 4,
    kind: 'info',
    labelKey: 'slowFall',
    detailKey: 'slowFallDetail',
  },
  {
    id: 'stunningStrike',
    characterClass: 'monk',
    minLevel: 5,
    kind: 'info',
    labelKey: 'stunningStrike',
    detailKey: 'stunningStrikeDetail',
  },
  {
    id: 'kiEmpoweredStrikes',
    characterClass: 'monk',
    minLevel: 6,
    kind: 'info',
    labelKey: 'kiEmpoweredStrikes',
    detailKey: 'kiEmpoweredStrikesDetail',
  },
  {
    id: 'wholenessOfBody',
    characterClass: 'monk',
    subclassId: 'openHand',
    minLevel: 6,
    kind: 'info',
    labelKey: 'wholenessOfBody',
    detailKey: 'wholenessOfBodyDetail',
  },

  // --- Monk: Caminho do Mestre Bêbado (Way of the Drunken Master, levels 3–6) ---
  {
    id: 'drunkenBonusProficiencies',
    characterClass: 'monk',
    subclassId: 'drunkenMaster',
    minLevel: 3,
    kind: 'info',
    labelKey: 'drunkenBonusProficiencies',
    detailKey: 'drunkenBonusProficienciesDetail',
  },
  {
    id: 'drunkenTechnique',
    characterClass: 'monk',
    subclassId: 'drunkenMaster',
    minLevel: 3,
    kind: 'info',
    labelKey: 'drunkenTechnique',
    detailKey: 'drunkenTechniqueDetail',
  },
  {
    id: 'tipsySway',
    characterClass: 'monk',
    subclassId: 'drunkenMaster',
    minLevel: 6,
    kind: 'info',
    labelKey: 'tipsySway',
    detailKey: 'tipsySwayDetail',
  },
  ...EXTRA_SUBCLASS_FEATURES,
]
