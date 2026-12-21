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
  subclassId?: SubclassId
  subclassLabel: string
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
    subclassId: 'graviturgy',
    subclassLabel: 'Graviturgy Magic',
    image: '/profiles/honda.png',
    accentColor: '#4a7cff',
  },
  {
    id: 'antunes',
    playerName: 'Antunes',
    characterName: 'Geraldo',
    characterClass: 'bard',
    classLabel: 'Bardo 5 / Bruxo 1',
    subclassId: 'eloquence',
    subclassLabel: 'Eloquência · Gênio (Ar)',
    image: '/profiles/antunes.png',
    accentColor: '#c44dff',
  },
  {
    id: 'keiti',
    playerName: 'Keiti',
    characterName: 'Wellby',
    characterClass: 'ranger',
    classLabel: 'Patrulheiro',
    subclassId: 'gloomStalker',
    subclassLabel: 'Gloom Stalker',
    image: '/profiles/keiti.png',
    accentColor: '#3dba6a',
  },
  {
    id: 'rafael',
    playerName: 'Rafael',
    characterName: 'Sebastião',
    characterClass: 'fighter',
    classLabel: 'Guerreiro',
    subclassId: 'battleMaster',
    subclassLabel: 'Battle Master',
    image: '/profiles/rafael.png',
    accentColor: '#e85d4c',
  },
  {
    id: 'leozin',
    playerName: 'Leozin',
    characterName: 'Kaneh',
    characterClass: 'fighter',
    classLabel: 'Guerreiro',
    subclassId: 'samurai',
    subclassLabel: 'Samurai',
    image: '/profiles/leozin.png',
    accentColor: '#f0a030',
  },
  {
    id: 'leozin-ladino',
    playerName: 'Leozin',
    characterName: 'Personagem do Leozin',
    characterClass: 'rogue',
    classLabel: 'Ladino',
    subclassLabel: '',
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
    subclassId: 'openHand',
    subclassLabel: 'Caminho da Mão Aberta',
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
    subclassId: 'greatOldOne',
    subclassLabel: 'O Grande Antigo (The Great Old One)',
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
    subclassId: 'drunkenMaster',
    subclassLabel: 'Caminho do Mestre Bêbado (Way of the Drunken Master)',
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
