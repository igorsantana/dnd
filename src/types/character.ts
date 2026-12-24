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
      name: 'Kilian Marévia',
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
      playerName: 'Douglas',
      class: 'Monge',
      subclass: 'Caminho da Mão Aberta',
      race: 'Firbolg',
      background: 'Herói do Povo',
      level: '6',
      alignment: 'Neutro e Bom',
      abilities: {
        strength: '16',
        dexterity: '20',
        constitution: '16',
        intelligence: '10',
        wisdom: '17',
        charisma: '7',
      },
      savingThrows: { strength: true, dexterity: true },
      skillProficiencies: { acrobatics: 1, athletics: 1, animalHandling: 1, survival: 1 },
      hpMax: '54',
      hpCurrent: '54',
      armorClass: '18',
      speed: '45',
      initiative: '+5',
      proficiencyBonus: '+3',
      currency: { copper: '0', silver: '0', electrum: '0', gold: '110', platinum: '0' },
      attacks: [
        {
          id: 'monk-shortsword-1',
          name: 'Espada Curta',
          bonus: '+8',
          damage: '1d6+5',
          damageType: 'Perfurante',
          notes: 'Arma de monge · Acuidade, Leve',
        },
        {
          id: 'monk-unarmed-1',
          name: 'Soco de Pedra',
          bonus: '+9',
          damage: '1d6+6',
          damageType: 'Concussão (Mágico)',
          notes: 'Golpe desarmado (Artes Marciais d6) · Bandagens de Poder Desarmado',
        },
        {
          id: 'monk-dart-1',
          name: "Dardo",
          bonus: '+8',
          damage: '1d4+5',
          damageType: "Perfurante",
          notes: "Arremesso (6/18 m) · Acuidade · arma de monge",
        },
        {
          id: 'monk-flurry-1',
          name: "Rajada de Golpes (Rajadão)",
          bonus: '+9',
          damage: '1d6+6',
          damageType: "Concussão (Mágico)",
          notes: "Ação bônus, 1 Ki: 2 golpes desarmados + efeito da Mão Aberta (CD 14: DES → Caído · FOR → empurrado 4,5 m · sem reações)",
        },
        {
          id: 'monk-stun-1',
          name: "Golpe Atordoante",
          bonus: '',
          damage: '',
          damageType: "",
          notes: "1 Ki ao acertar um golpe corpo a corpo: CD 14 CON ou Atordoado até o fim do seu próximo turno",
        },
      ],
      magicItems: [
        {
          id: 'monk-magic-1',
          name: "Bandagens de Poder Desarmado",
          description: "item maravilhoso · incomum\n\nEnquanto usa estas bandagens, você tem +1 de bônus nas jogadas de ataque e de dano feitas com seus Ataques Desarmados. Esses golpes causam, à sua escolha, dano de Força ou o tipo de dano normal deles.\n\nBase: Bandagens de Poder Desarmado (+1 Wraps of Unarmed Power, XDMG p. 325).",
          attuned: false,
          equipped: false,
          personal: true,
        },
        {
          id: 'monk-magic-2',
          name: "Cachimbo de Monstros de Fumaça",
          description: "item maravilhoso · comum\n\nEnquanto fuma este cachimbo, você pode usar uma ação para exalar uma baforada de fumaça que toma a forma de uma criatura, como um dragão, um flumph ou um slaad. A forma precisa caber em um cubo de 30 cm de lado e perde o formato após alguns segundos, tornando-se uma baforada comum de fumaça.\n\nBase: Pipe of Smoke Monsters (XDMG p. 285).",
          attuned: false,
          equipped: false,
          personal: true,
        },
        {
          id: 'monk-magic-3',
          name: "Saco Infinito de Poeira da Deliciosidade",
          description: "item maravilhoso · incomum\n\nEste pó marrom-avermelhado pode ser polvilhado sobre qualquer substância comestível para melhorar muito o sabor. O pó também entorpece os sentidos: quem comer comida temperada com ele tem desvantagem em testes de Sabedoria e salvaguardas de Sabedoria por 1 hora. Neste saco o pó nunca acaba (infinito).\n\nBase: Dust of Deliciousness (EGW p. 267), com suprimento infinito em vez de 6 porções.",
          attuned: false,
          equipped: false,
          personal: true,
        },
      ],
      inventory: [
        {
          id: 'monk-inv-4',
          name: "Utensílios de Cozinheiro",
          quantity: '1',
          notes: "Ferramenta (artesão)",
          personal: true,
        },
        {
          id: 'monk-inv-5',
          name: "Pote de Ferro",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-6',
          name: "Mochila",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-7',
          name: "Pé de Cabra",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-8',
          name: "Martelo",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-9',
          name: "Pá",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-10',
          name: "Pítons",
          quantity: '10',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-11',
          name: "Tochas",
          quantity: '10',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-12',
          name: "Caixa de Fogo",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-13',
          name: "Rações",
          quantity: '10',
          notes: "10 dias",
          personal: true,
        },
        {
          id: 'monk-inv-14',
          name: "Cantil",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-15',
          name: "Corda de Cânhamo (15 m)",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-16',
          name: "Dardos",
          quantity: '10',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-17',
          name: "Roupas Comuns",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-18',
          name: "Algibeira",
          quantity: '1',
          notes: "",
          personal: true,
        },
      ],
      classFeatures: {
        extraAttack: '2',
      },
      notes:
        "Akebono BigBig Naldephinenn — Firbolg de 2,5 m, 242 anos, 186 kg · olhos verdes, pele e cabelo cinza.\n\nMonge Nível 6 — Caminho da Mão Aberta\n• Defesa sem Armadura: CA 18 (10 + 5 DES + 3 SAB)\n• Movimento sem Armadura: +15 ft (Deslocamento total: 45 ft / 13,5 m)\n• Pontos de Ki: 6 · CD de Ki: 14 (8 + 3 prof + 3 SAB)\n• Ataque Extra: 2 ataques na ação · 3º ataque como ação bônus (Artes Marciais)\n• Rajadão / Rajada de Golpes (1 Ki): +2 ataques + efeito da Mão Aberta\n• Atordoante / Golpe Atordoante (1 Ki): CD 14 CON ou fica Atordoado\n• Defesa / Defesa Paciente (1 Ki): Esquivar\n• Passo do Vento (1 Ki): Desengajar\n• Defletir Projéteis (reação): parar e devolver — reduz dano em 1d10 + 11 (DES + nível)\n• Queda Lenta (reação): reduz dano de queda em 30\n• Golpes Potencializados por Ki (nível 6): ataques desarmados contam como mágicos\n• Integridade Corporal (nível 6, ação, 1×/descanso longo): recupera 18 PV (3 × nível)\n• Magia Firbolg: Disfarçar-se (1 m menor)\n• Passo Oculto (ação bônus): fica invisível até o próximo turno\n• Monumento Poderoso: conta como maior para carga e empurrar\n• Língua da Besta e da Folha: fala com plantas e animais\n\nProficiências: Lidar com Animais, Sobrevivência · Ferramenta de artesão (utensílios de cozinheiro) · Veículos (terrestres) · Idiomas: Comum, Élfico, Gigante.\n\nPersonalidade: Quando eu fixo minha mente em algo, eu sigo esse caminho, não importa o que fique no caminho.\nIdeal: Destino. Nada, nem ninguém, pode me manter longe do meu chamado.\nVínculo: Eu trabalho a terra, eu amo a terra e eu vou defender a terra.\nFraqueza: Eu estou convencido sobre o significado do meu destino, e cego aos riscos e falhas.\n\nHistória: Akebono BigBig é um Firbolg de 2,5 metros que vivia como cozinheiro no antigo Mosteiro das Montanhas Cinzentas. Enquanto preparava refeições e carregava enormes caldeirões diariamente, acabou desenvolvendo uma força e resistência monstruosas, tornando-se um poderoso monge. Sua fama nasceu quando derrotou sozinho o terrível monstro Gorath, o Devorador da Névoa, protegendo o mosteiro usando apenas os próprios punhos e uma panela de ferro gigante.",
    }
  }

  if (profileId === 'tripp') {
    return {
      id: '7d199b00-6060-4000-8000-000000000006',
      profileId: 'tripp',
      name: 'Tripp von Aars',
      playerName: 'Marcelo',
      class: 'Bruxo',
      subclass: 'O Grande Antigo (The Great Old One)',
      race: 'Humano (Variante)',
      background: 'Criminoso',
      level: '6',
      alignment: 'Leal e Neutro',
      abilities: {
        strength: '10',
        dexterity: '10',
        constitution: '10',
        intelligence: '10',
        wisdom: '10',
        charisma: '10',
      },
      savingThrows: { wisdom: true, charisma: true },
      skillProficiencies: { deception: 1, intimidation: 1, nature: 1, persuasion: 1, sleightOfHand: 1 },
      hpMax: '',
      hpCurrent: '',
      armorClass: '',
      speed: '30',
      initiative: '',
      proficiencyBonus: '+3',
      spellAttackBonus: '',
      spellSaveDC: '',
      attacks: [
        {
          id: 'warlock-blast-1',
          name: "Rajada Mística (Eldritch Blast)",
          bonus: '',
          damage: '1d10+CAR',
          damageType: "Energia (Força)",
          notes: "Truque · 36 m · 2 raios (nível 5+), cada um com ataque e dano · Rajada Agonizante: +CAR no dano de cada raio · bônus = proficiência + CAR",
        },
        {
          id: 'warlock-dagger-1',
          name: 'Adaga',
          bonus: '',
          damage: '1d4',
          damageType: 'Perfurante',
          notes: 'Acuidade, Leve, Arremesso (6/18 m)',
        },
      ],
      magicItems: [],
      inventory: [
        {
          id: 'warlock-inv-1',
          name: "Mochila",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-2',
          name: "Livro de conhecimento (lore)",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-3',
          name: "Frasco de tinta",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-4',
          name: "Pena de escrever",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-5',
          name: "Folhas de pergaminho",
          quantity: '10',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-6',
          name: "Saquinho de areia",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'warlock-inv-7',
          name: "Faca pequena",
          quantity: '1',
          notes: "",
          personal: true,
        },
      ],
      spells: [],
      spellSlots: {
        '3': { total: '2', used: '0' },
      },
      classFeatures: {
        warlockPatron: 'O Grande Antigo (The Great Old One)',
        pactMagicSlots: '2 espaços de 3º nível (descanso curto)',
        warlockNotes: "Patrono: Cthulhu (Grande Antigo)\nPacto da Corrente — familiar: Pritt, o choco (cuddlefish)\nInvocações: Rajada Agonizante (+CAR no dano da Rajada Mística) · Voz do Mestre da Corrente",
      },
      notes:
        "Patrono (GOO): Cthulhu\n\n• Pacto da Corrente — Pritt (cuddlefish / choco)\n• Mente Desperta: comunica-se telepaticamente com qualquer criatura a até 9 m (30 ft), independentemente do idioma.\n• Invocações Místicas:\n   – Rajada Agonizante: +CAR na Rajada Mística\n   – Voz do Mestre da Corrente\n\nPersonalidade: A melhor maneira de me fazer fazer algo é dizer que eu não consigo.\nIdeal: Sou leal aos meus amigos, não a ideais, e o resto que vá nadar no Estige por mim.\nVínculo: Alguém que eu amava morreu por causa de um erro meu. Isso nunca mais vai acontecer.\nFraqueza: Se há um plano, eu esqueço. Se não esqueço, ignoro.\n\nAntecedente: Criminoso (Chantagista) · Raça: Humano (Variante) · Idiomas: Comum, Élfico\n\nHistória: Nascido de um casal desconhecido de camponeses na distante vila de Frighton, Tripp sempre sentiu que não havia ninguém em quem confiar. Perdeu os pais aos 6 anos e foi sequestrado por uma rede de tráfico de crianças da cidade de Bouldertown; a vida sempre dava um jeito de afastá-lo de possíveis amigos e laços. Até que, aos 10 anos, ainda sob o regime cruel dos seus \"cuidadores\", foi visitado em um sono profundo por uma entidade ancestral conhecida como \"Cthulhu\". Ali fez seu primeiro amigo: o choco (cuddlefish), \"personificação\" do seu pacto para a vida, Pritt. Menos de um mês depois, um meio-elfo misterioso e acolhedor invadiu sua masmorra e libertou não só ele, mas os outros 11 \"irmãos de criação\" com quem dividiu aqueles 4 anos penosos.\nScarlet nunca teve faro para dinheiro nem para necessidades básicas de sobrevivência, sendo uma feiticeira mal-nascida de uma vila antimagia, e aprendeu cedo a vagar e a se afastar das pessoas. Dele, não. Usando o que aprendeu em livros, romances e bardos, Tripp garantiu o sustento da sua companheira e amiga meio-elfa, a quem admirava como uma... \"mentora\", mesmo que na maior parte das vezes fosse ele quem cuidava dela. E, claro, sendo agora andarilhos, todos os meios eram justificáveis.",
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
      background: 'Eremita',
      level: '6',
      alignment: '',
      abilities: {
        strength: '12',
        dexterity: '20',
        constitution: '14',
        intelligence: '9',
        wisdom: '17',
        charisma: '11',
      },
      savingThrows: { strength: true, dexterity: true },
      skillProficiencies: { acrobatics: 1, stealth: 1, medicine: 1, religion: 1, performance: 1 },
      hpMax: '44',
      hpCurrent: '44',
      armorClass: '18',
      speed: '45',
      initiative: '+5',
      proficiencyBonus: '+3',
      currency: { copper: '0', silver: '0', electrum: '0', gold: '5', platinum: '0' },
      attacks: [
        {
          id: 'monk-unarmed-1',
          name: "Golpe Desarmado",
          bonus: '+8',
          damage: '1d6+5',
          damageType: "Concussão (Mágico)",
          notes: "Artes Marciais d6 · +1 no ataque e dano (+9 / 1d6+6) com a Tatuagem da Garra Mística sintonizada · 1 golpe extra como ação bônus",
        },
        {
          id: 'monk-staff-1',
          name: "Bastão",
          bonus: '+8',
          damage: '1d6+5',
          damageType: "Concussão",
          notes: "Arma de monge · Versátil (1d8+5 com duas mãos)",
        },
        {
          id: 'monk-dart-1',
          name: "Dardo",
          bonus: '+8',
          damage: '1d4+5',
          damageType: "Perfurante",
          notes: "Arremesso (6/18 m) · Acuidade · arma de monge",
        },
        {
          id: 'monk-flurry-1',
          name: "Rajada de Golpes",
          bonus: '+8',
          damage: '1d6+5',
          damageType: "Concussão (Mágico)",
          notes: "Ação bônus, 1 Ki: 2 golpes desarmados · Técnica do Bêbado: também Desengajar e +3 m de deslocamento",
        },
        {
          id: 'monk-stun-1',
          name: "Golpe Atordoante",
          bonus: '',
          damage: '',
          damageType: "",
          notes: "1 Ki ao acertar: CD 14 CON ou Atordoado até o fim do seu próximo turno",
        },
        {
          id: 'monk-claw-1',
          name: "Malho Místico (Tatuagem da Garra Mística)",
          bonus: '',
          damage: '1d6',
          damageType: "Energia (Força)",
          notes: "Ação bônus, 1×/amanhecer, 1 min: ataques corpo a corpo com alcance +4,5 m e +1d6 de dano de energia extra por acerto",
        },
      ],
      magicItems: [],
      inventory: [
        {
          id: 'monk-inv-1',
          name: "Estojo de Pergaminhos",
          quantity: '1',
          notes: "Cheio de anotações dos seus estudos ou orações (Eremita)",
          personal: true,
        },
        {
          id: 'monk-inv-2',
          name: "Cobertor de Inverno",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-3',
          name: "Roupas Comuns",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-4',
          name: "Kit de Herbalismo",
          quantity: '1',
          notes: "",
          personal: true,
        },
        {
          id: 'monk-inv-5',
          name: "Bastão",
          quantity: '1',
          notes: "Equipamento inicial de monge (arma simples)",
          personal: true,
        },
        {
          id: 'monk-inv-6',
          name: "Pacote de Explorador",
          quantity: '1',
          notes: "Mochila, saco de dormir, kit de refeição, caixa de fogo, 10 tochas, 10 dias de rações, cantil e 15 m de corda",
          personal: true,
        },
        {
          id: 'monk-inv-7',
          name: "Dardos",
          quantity: '10',
          notes: "",
          personal: true,
        },
      ],
      classFeatures: {
        extraAttack: '2',
      },
      notes:
        "Monge Nível 6 — Caminho do Mestre Bêbado · Aasimar · Eremita\n\nAtributos (conjunto 17/15/14/12/11/9): DES 17, SAB 15, CON 14, FOR 12, CAR 11, INT 9\n• Aasimar (bônus livre): DES +2, SAB +1 → DES 19, SAB 16\n• Nível 4 (Aumento de Atributo): DES +1, SAB +1 → DES 20, SAB 17 (teto 20)\n\nPV: 8 + CON no nível 1 (10); níveis 2–6 rolados 4, 3, 5, 7, 5 (+2 CON cada) → 44 PV\nCA 18 (10 + 5 DES + 3 SAB) · Deslocamento 45 ft / 13,5 m (30 + 15 Movimento sem Armadura)\nKi: 6 pontos · CD de Ki 14 (8 + 3 prof + 3 SAB)\nSalvaguardas: FOR +4, DES +8 (proficientes) · CON +2, INT −1, SAB +3, CAR 0\nPerícias: Acrobacia +8, Furtividade +8, Medicina +6, Religião +2 (Eremita), Atuação +3 (Mestre Bêbado)\nFerramentas: Ferramentas de Cartógrafo (monge), Kit de Herbalismo (Eremita), Suprimentos de Cervejeiro (Mestre Bêbado)\nIdiomas: Comum, Celestial + 1 à escolha (Eremita)\n\nAasimar (Monstros do Multiverso): Visão no Escuro 18 m · Resistência Celestial (necrótico e radiante) · Mãos Curativas (1×/descanso longo, 3d4 PV) · Portador da Luz (truque Luz, CAR)\n• Revelação Celestial (nível 3, ação bônus, 1 min, 1×/descanso longo): Alma Radiante — asas espectrais: deslocamento de voo igual ao de caminhada (45 ft / 13,5 m) e +3 de dano radiante extra 1×/turno em um alvo que você danificar com ataque ou magia.\n\nMestre Bêbado: Técnica do Bêbado (a Rajada de Golpes também dá Desengajar e +3 m de deslocamento) · Passo Cambaleante (nível 6): Levantar-se de Um Salto (1 Ki-ação bônus, levanta sem gastar deslocamento) e Redirecionar Ataque (1 Ki, reação, quando um ataque corpo a corpo contra você erra).\nMonge 6: Ataque Extra · Golpe Atordoante (CD 14 CON) · Golpes Potencializados por Ki (mágico) · Defletir Projéteis (1d10 + 11) · Queda Lenta (−30).",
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
