import { pick } from '../i18n'

export type CharacterClass =
  | 'wizard'
  | 'bard'
  | 'ranger'
  | 'fighter'
  | 'rogue'
  | 'monk'
  | 'warlock'

export type SubclassId =
  | 'abjuration'
  | 'evocation'
  | 'divination'
  | 'graviturgy'
  | 'chronurgy'
  | 'lore'
  | 'valor'
  | 'eloquence'
  | 'hunter'
  | 'beastMaster'
  | 'gloomStalker'
  | 'champion'
  | 'battleMaster'
  | 'samurai'
  | 'thief'
  | 'assassin'
  | 'swashbuckler'
  | 'openHand'
  | 'shadow'
  | 'drunkenMaster'
  | 'archfey'
  | 'fiend'
  | 'genie'
  | 'greatOldOne'

export interface PlayerProfile {
  id: string
  playerName: string
  characterName: string
  characterClass: CharacterClass
  classLabel: string
  classLabelEn: string
  subclassId?: SubclassId
  subclassLabel: string
  subclassLabelEn: string
  image: string
  accentColor: string
  guestOnly?: boolean
}

export const PLAYER_PROFILES: PlayerProfile[] = [
  {
    id: 'honda',
    playerName: 'Honda',
    characterName: 'Yohann',
    characterClass: 'wizard',
    classLabel: 'Mago',
    classLabelEn: 'Wizard',
    subclassId: 'graviturgy',
    subclassLabel: 'Graviturgy Magic',
    subclassLabelEn: 'Graviturgy Magic',
    image: '/profiles/honda.png',
    accentColor: '#4a7cff',
  },
  {
    id: 'antunes',
    playerName: 'Antunes',
    characterName: 'Geraldo',
    characterClass: 'bard',
    classLabel: 'Bardo 5 / Bruxo 1',
    classLabelEn: 'Bard 5 / Warlock 1',
    subclassId: 'eloquence',
    subclassLabel: 'Eloquência · Gênio (Ar)',
    subclassLabelEn: 'Eloquence · Genie (Air)',
    image: '/profiles/antunes.png',
    accentColor: '#c44dff',
  },
  {
    id: 'keiti',
    playerName: 'Keiti',
    characterName: 'Wellby',
    characterClass: 'ranger',
    classLabel: 'Patrulheiro',
    classLabelEn: 'Ranger',
    subclassId: 'gloomStalker',
    subclassLabel: 'Gloom Stalker',
    subclassLabelEn: 'Gloom Stalker',
    image: '/profiles/keiti.png',
    accentColor: '#3dba6a',
  },
  {
    id: 'rafael',
    playerName: 'Rafael',
    characterName: 'Sebastião',
    characterClass: 'fighter',
    classLabel: 'Guerreiro',
    classLabelEn: 'Fighter',
    subclassId: 'battleMaster',
    subclassLabel: 'Battle Master',
    subclassLabelEn: 'Battle Master',
    image: '/profiles/rafael.png',
    accentColor: '#e85d4c',
  },
  {
    id: 'leozin',
    playerName: 'Leozin',
    characterName: 'Kaneh',
    characterClass: 'fighter',
    classLabel: 'Guerreiro',
    classLabelEn: 'Fighter',
    subclassId: 'samurai',
    subclassLabel: 'Samurai',
    subclassLabelEn: 'Samurai',
    image: '/profiles/leozin.png',
    accentColor: '#f0a030',
  },
  {
    id: 'leozin-ladino',
    playerName: 'Leozin',
    characterName: 'Personagem do Leozin',
    characterClass: 'rogue',
    classLabel: 'Ladino',
    classLabelEn: 'Rogue',
    subclassLabel: '',
    subclassLabelEn: '',
    image: '/profiles/leozin-ladino.png',
    accentColor: '#55f7ff',
    guestOnly: true,
  },
  {
    id: 'akebono',
    playerName: 'Convidado',
    characterName: 'Akebono "Big Big"',
    characterClass: 'monk',
    classLabel: 'Monge',
    classLabelEn: 'Monk',
    subclassId: 'openHand',
    subclassLabel: 'Caminho da Mão Aberta',
    subclassLabelEn: 'Way of the Open Hand',
    image: '/profiles/akebono.png',
    accentColor: '#ff7733',
    guestOnly: true,
  },
  {
    id: 'tripp',
    playerName: 'Convidado',
    characterName: 'Tripp von Aars',
    characterClass: 'warlock',
    classLabel: 'Bruxo',
    classLabelEn: 'Warlock',
    subclassId: 'greatOldOne',
    subclassLabel: 'O Grande Antigo (The Great Old One)',
    subclassLabelEn: 'The Great Old One',
    image: '/profiles/tripp.svg',
    accentColor: '#ff4da6',
    guestOnly: true,
  },
  {
    id: 'chucro',
    playerName: 'Convidado',
    characterName: 'Chucro Buarque',
    characterClass: 'monk',
    classLabel: 'Monge',
    classLabelEn: 'Monk',
    subclassId: 'drunkenMaster',
    subclassLabel: 'Caminho do Mestre Bêbado (Way of the Drunken Master)',
    subclassLabelEn: 'Way of the Drunken Master',
    image: '/profiles/chucro.png',
    accentColor: '#f0b840',
    guestOnly: true,
  },
]

export function getProfileById(id: string): PlayerProfile | undefined {
  return PLAYER_PROFILES.find((p) => p.id === id)
}

export function getVisibleProfiles(includeGuests: boolean): PlayerProfile[] {
  if (includeGuests) return PLAYER_PROFILES
  return PLAYER_PROFILES.filter((p) => !p.guestOnly)
}

/** Player name for display ("Convidado" placeholder follows the language). */
export function playerNameLabel(name: string): string {
  return name === 'Convidado' ? pick('Convidado', 'Guest') : name
}

/** Class text shown on screen in the active language (the stored classLabel stays Portuguese). */
export function profileClassLabel(profile: Pick<PlayerProfile, 'classLabel' | 'classLabelEn'>): string {
  return pick(profile.classLabel, profile.classLabelEn)
}
