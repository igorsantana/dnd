export interface MagicItemCatalogDocument {
  name: string
  source: string
  page?: number
  type: string
  rarity: string
  reqAttune?: boolean
  weight?: number
  ac?: number
  bonusAc?: string
  stealth?: boolean
  resist?: string[]
  weaponCategory?: string
  weapon?: string
  tier?: string
  bonusWeapon?: string
  dmg1?: string
  dmgType?: string
  property?: string[]
  entries: Array<string | { type?: string; name?: string; entries?: string[] }>
}

export interface MagicItemCatalogEntry {
  id: string
  kind: 'item'
  name: string
  source: string
  rarity: string
  typeLabel: string
  document: MagicItemCatalogDocument
  extensions?: {
    lore?: {
      background?: string
    }
  }
}

/** Session loot / homebrew catalog for DM grants. */
export const MAGIC_ITEM_CATALOG: MagicItemCatalogEntry[] = [
  {
    id: 'White Dragon Scale Mail|dmg',
    kind: 'item',
    name: 'Camisão de Escamas de Dragão Branco',
    source: 'DMG',
    rarity: 'muito rara',
    typeLabel: 'armadura média',
    document: {
      name: 'Camisão de Escamas de Dragão Branco',
      source: 'DMG',
      page: 165,
      type: 'armadura média',
      rarity: 'muito rara',
      reqAttune: true,
      weight: 45,
      ac: 14,
      bonusAc: '+1',
      stealth: true,
      resist: ['frio'],
      entries: [
        'O camisão de escamas de dragão é feito das escamas de um tipo de dragão. Às vezes, dragões coletam suas escamas descartadas e as presenteiam a humanoides. Outras vezes, caçadores cuidadosamente esfolam e preservam o couro de um dragão morto. Em ambos os casos, o camisão de escamas de dragão é altamente valorizado. Enquanto usa esta armadura, você recebe um bônus de +1 na CA, tem vantagem em salvaguardas contra a Presença Amedrontadora e as armas de sopro de dragões, e tem resistência a dano de frio.',
        'Além disso, você pode concentrar seus sentidos como uma ação para discernir magicamente a distância e a direção até o dragão branco mais próximo a até 30 milhas de você. Essa ação especial não pode ser usada novamente até o próximo amanhecer.',
      ],
    },
  },
  {
    id: 'homebrew_harshnag-godspurn-greataxe',
    kind: 'item',
    name: 'Machado Grande de Harshnag',
    source: 'HB',
    rarity: 'rara',
    typeLabel: 'arma marcial',
    document: {
      name: 'Machado Grande de Harshnag',
      source: 'HB',
      type: 'arma marcial',
      weaponCategory: 'martial',
      weapon: 'greataxe',
      rarity: 'rara',
      tier: 'major',
      reqAttune: true,
      weight: 325,
      bonusWeapon: '+1',
      dmg1: '2d12',
      dmgType: 'S',
      property: ['pesada', 'duas mãos'],
      entries: [
        {
          type: 'entries',
          entries: [
            'Você recebe um bônus de +1 nas jogadas de ataque e dano feitas com esta arma mágica. Ela é dimensionada para um gigante e pesa 147 kg. Em um acerto, causa 2d12 de dano cortante.',
          ],
        },
        {
          type: 'entries',
          name: 'Peso do Quebrador de Juramentos',
          entries: [
            'Se você for Médio ou menor, seu deslocamento é reduzido em 3 metros enquanto carregar ou empunhar esta arma, e você tem desvantagem nas jogadas de ataque feitas com ela. Você não pode ativar Desprezo Invernal.',
          ],
        },
        {
          type: 'entries',
          name: 'Fio do Matador de Parentes',
          entries: [
            'Quando você acerta com esta arma e você é um Gigante, o alvo sofre 1d12 de dano cortante extra se o alvo for um Gigante.',
          ],
        },
        {
          type: 'entries',
          name: 'Despertar do Gelo',
          entries: [
            'O machado emite luz plena em um raio de 6 metros e penumbra por mais 6 metros quando a temperatura ao redor cai abaixo de −17 °C. A luz não pode ser apagada nessas condições.',
          ],
        },
        {
          type: 'entries',
          name: 'Desprezo Invernal',
          entries: [
            'Enquanto estiver sintonizado com esta arma e você for um Gigante, você pode usar uma ação para exalar desprezo congelante em um cone de 4,5 metros. Cada criatura na área deve fazer um teste de resistência de Constituição CD 14, sofrendo 4d6 de dano de frio em uma falha, ou metade desse dano em um sucesso. Depois de usar esta propriedade, você não pode usá-la novamente até o próximo amanhecer.',
          ],
        },
      ],
    },
    extensions: {
      lore: {
        // Homebrew world (Hellingheim): inverted Harshnag / Gurt-axe pattern —
        // god-forged relic → villainous wielder → buried and lost.
        background:
          'O machado grande é um relicário do vale de Hellingheim, ao sul do Vale do Vulcão. Conta-se que foi empunhado pela primeira vez por Karontor, o deus da deformidade e do ressentimento entre os gigantes — mas ninguém sabe como chegou às mãos de Harshnag, o gigante da tempestade renegado.\n\nHarshnag foi uma figura terrível: expulso do ordning, assassino do próprio povo, mercenário que aceitava contratos contra outros gigantes e blasfemador que cuspia nos nomes dos deuses. Empunhou o machado até que Valgusk, lorde gigante da colina, o matou. Valgusk enterrou a arma sob o trono de Harshnag, e desde então ela se perdeu.',
      },
    },
  },
  {
    id: 'Bracer of Flying Daggers|wdh',
    kind: 'item',
    name: 'Braçadeira de Adagas Voadoras',
    source: 'WDH',
    rarity: 'rara',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Braçadeira de Adagas Voadoras',
      source: 'WDH',
      type: 'item maravilhoso',
      rarity: 'rara',
      reqAttune: true,
      entries: [
        'Esta braçadeira parece ter finas adagas presas a ela. Com uma ação, você pode puxar até duas adagas mágicas da braçadeira e arremessá-las imediatamente, fazendo um ataque à distância com cada adaga. Uma adaga desaparece se você não a arremessar na hora, e as adagas desaparecem logo depois de acertarem ou errarem. A braçadeira nunca fica sem adagas.',
      ],
    },
  },
  {
    id: "Wayfarer's Boots|bgg",
    kind: 'item',
    name: 'Botas do Viajante',
    source: 'BGG',
    rarity: 'rara',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Botas do Viajante',
      source: 'BGG',
      type: 'item maravilhoso',
      rarity: 'rara',
      reqAttune: true,
      entries: [
        'Este par de botas é feito de tecido resistente, com a runa da jornada bordada em fio dourado acima de cada calcanhar. Enquanto você as usa, seu deslocamento de caminhada aumenta em 3 metros e você tem vantagem em testes de Sabedoria (Sobrevivência).',
        {
          type: 'entries',
          name: 'Invocando as Runas',
          entries: [
            'Com uma ação bônus, você pode invocar as runas das botas para conjurar a magia retirada acelerada (expeditious retreat) com elas. Depois que as runas forem invocadas, não podem ser invocadas novamente até o próximo amanhecer.',
          ],
        },
      ],
    },
  },
  {
    id: 'Cap of Water Breathing|dmg',
    kind: 'item',
    name: 'Gorro de Respiração Aquática',
    source: 'DMG',
    rarity: 'incomum',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Gorro de Respiração Aquática',
      source: 'DMG',
      type: 'item maravilhoso',
      rarity: 'incomum',
      entries: [
        'Enquanto usa este gorro debaixo d\u2019água, você pode falar sua palavra de comando com uma ação para criar uma bolha de ar ao redor da sua cabeça. Ela permite que você respire normalmente debaixo d\u2019água. A bolha permanece com você até que você fale a palavra de comando novamente, o gorro seja removido ou você não esteja mais debaixo d\u2019água.',
      ],
    },
  },
  {
    id: 'Sanctum Amulet|bgg',
    kind: 'item',
    name: 'Amuleto do Santuário',
    source: 'BGG',
    rarity: 'muito rara',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Amuleto do Santuário',
      source: 'BGG',
      page: 116,
      type: 'item maravilhoso',
      rarity: 'muito rara',
      reqAttune: true,
      resist: ['necrótico'],
      entries: [
        'Um pingente de opala negra pende na base desta corrente perolada. A runa sagrada está gravada no verso do pingente.',
        'Enquanto usa este item, você tem resistência a dano necrótico. Além disso, você pode conjurar o truque poupar os moribundos (spare the dying) usando uma ação ou uma ação bônus.',
        {
          type: 'entries',
          name: 'Invocando a Runa',
          entries: [
            'Quando uma criatura que você possa ver a até 18 metros de você é reduzida a 0 pontos de vida por causa de dano, você pode usar sua reação para invocar a runa do item, fazendo o pingente brilhar com uma luz pálida. A criatura, em vez disso, cai para 1 ponto de vida.',
            'Depois que a runa for invocada, ela não pode ser invocada novamente até o próximo amanhecer.',
          ],
        },
      ],
    },
  },
  {
    id: 'Cape of Enlargement|pabtso',
    kind: 'item',
    name: 'Capa do Agigantamento',
    source: 'PaBTSO',
    rarity: 'muito rara',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Capa do Agigantamento',
      source: 'PaBTSO',
      page: 217,
      type: 'item maravilhoso',
      rarity: 'muito rara',
      reqAttune: true,
      entries: [
        'Antigas runas estão bordadas com fio de prata ao longo da bainha desta capa roxo-acinzentada.',
        'A capa tem 3 cargas. Com uma ação bônus enquanto a veste, você pode gastar 1 de suas cargas para aumentar de tamanho, recebendo os seguintes benefícios:',
        '• Seu tamanho aumenta em uma categoria — de Médio para Grande, por exemplo. Se não houver espaço suficiente para seu tamanho aumentar em uma categoria, você se torna do maior tamanho possível no espaço disponível.',
        '• Você tem vantagem em testes de Força e em salvaguardas de Força.',
        '• Quando você acerta com uma jogada de ataque usando uma arma ou um ataque desarmado, pode adicionar seu bônus de proficiência ao dano do ataque.',
        'Esses benefícios duram 10 minutos ou até você usar outra ação bônus para dispensá-los. A capa recupera 1d3 cargas gastas por dia ao amanhecer.',
      ],
    },
  },
  {
    id: 'Eldritch Claw Tattoo|tce',
    kind: 'item',
    name: 'Tatuagem da Garra Mística',
    source: 'TCE',
    rarity: 'incomum',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Tatuagem da Garra Mística',
      source: 'TCE',
      page: 126,
      type: 'item maravilhoso',
      rarity: 'incomum',
      reqAttune: true,
      bonusWeapon: '+1',
      entries: [
        'Produzida por uma agulha especial, esta tatuagem mágica retrata formas semelhantes a garras e outros desenhos pontiagudos.',
        {
          type: 'entries',
          name: 'Sintonização da Tatuagem',
          entries: [
            'Para se sintonizar com este item, você segura a agulha contra a pele no local onde quer que a tatuagem apareça, pressionando-a durante todo o processo de sintonização. Quando a sintonização termina, a agulha se transforma na tinta que forma a tatuagem, que surge na pele.',
            'Se sua sintonização com a tatuagem terminar, ela desaparece e a agulha reaparece no seu espaço.',
          ],
        },
        {
          type: 'entries',
          name: 'Golpes Mágicos',
          entries: [
            'Enquanto a tatuagem estiver na sua pele, seus golpes desarmados são considerados mágicos para fins de superar imunidade e resistência a ataques não mágicos, e você recebe um bônus de +1 nas jogadas de ataque e dano com golpes desarmados.',
          ],
        },
        {
          type: 'entries',
          name: 'Malho Místico',
          entries: [
            'Com uma ação bônus, você pode potencializar a tatuagem por 1 minuto. Durante esse tempo, cada um dos seus ataques corpo a corpo com uma arma ou golpe desarmado pode alcançar um alvo a até 4,5 metros de você, enquanto tentáculos de tinta se lançam em direção ao alvo. Além disso, seus ataques corpo a corpo causam 1d6 de dano de energia adicional em um acerto. Depois de usada, esta ação bônus não pode ser usada novamente até o próximo amanhecer.',
          ],
        },
      ],
    },
  },
  {
    id: 'Grasping Whip|bmt',
    kind: 'item',
    name: 'Chicote Agarrador',
    source: 'BMT',
    rarity: 'rara',
    typeLabel: 'arma marcial',
    document: {
      name: 'Chicote Agarrador',
      source: 'BMT',
      page: 67,
      type: 'arma marcial',
      weaponCategory: 'martial',
      weapon: 'whip',
      rarity: 'rara',
      weight: 3,
      bonusWeapon: '+1',
      dmg1: '1d4',
      dmgType: 'S',
      property: ['acuidade', 'alcance'],
      entries: [
        'Você recebe um bônus de +1 nas jogadas de ataque e dano feitas com este chicote mágico. Quando você acerta uma criatura ou objeto Grande ou menor com este chicote, pode puxá-lo 1,5 metro em sua direção em vez de causar dano.',
      ],
    },
  },
  {
    id: 'Wind Fan|dmg',
    kind: 'item',
    name: 'Leque do Vento',
    source: 'DMG',
    rarity: 'incomum',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Leque do Vento',
      source: 'DMG',
      page: 213,
      type: 'item maravilhoso',
      rarity: 'incomum',
      tier: 'major',
      entries: [
        'Enquanto segura este leque, você pode usar uma ação para conjurar a magia lufada de vento (gust of wind, CD 13 de resistência) com ele. Depois de usado, o leque não deve ser usado novamente até o próximo amanhecer. Cada vez que for usado novamente antes disso, há 20% de chance cumulativa de ele não funcionar e se rasgar em farrapos inúteis e não mágicos.',
      ],
    },
  },
  {
    id: 'homebrew_robe-of-displacement',
    kind: 'item',
    name: 'Robe do Deslocamento',
    source: 'HB',
    rarity: 'rara',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Robe do Deslocamento',
      source: 'HB',
      type: 'item maravilhoso',
      rarity: 'rara',
      tier: 'major',
      reqAttune: true,
      entries: [
        'Versão modificada da Capa do Deslocamento (DMG), em forma de robe.',
        {
          type: 'entries',
          name: 'Ilusão de Deslocamento',
          entries: [
            'Enquanto você veste este robe, ele projeta uma ilusão que faz você parecer estar em um lugar próximo da sua posição real, fazendo com que qualquer criatura tenha desvantagem nas jogadas de ataque contra você. Se você sofrer dano, esta propriedade deixa de funcionar até o início do seu próximo turno. Esta propriedade é suprimida enquanto você estiver incapacitado, impedido (restrained) ou, de outra forma, incapaz de se mover.',
          ],
        },
        {
          type: 'entries',
          name: 'Passo pelo Plano das Sombras',
          entries: [
            'Com uma ação bônus, você pode se teletransportar até 13,5 metros (45 pés) através do Plano das Sombras, reaparecendo em um espaço desocupado ao lado de um aliado que você possa ver dentro desse alcance.',
            'Quando você faz isso, o robe perde a propriedade Ilusão de Deslocamento até o próximo amanhecer.',
            'Esta habilidade só pode ser usada uma vez e recarrega no próximo amanhecer.',
          ],
        },
      ],
    },
  },
  {
    id: 'Amulet of the Drunkard|egw',
    kind: 'item',
    name: 'Amuleto do Bêbado',
    source: 'EGW',
    rarity: 'incomum',
    typeLabel: 'item maravilhoso',
    document: {
      name: 'Amuleto do Bêbado',
      source: 'EGW',
      page: 265,
      type: 'item maravilhoso',
      rarity: 'incomum',
      entries: [
        'Este amuleto cheira a madeira velha manchada de cerveja. Enquanto o usa, você pode recuperar 4d4 + 4 pontos de vida quando beber uma caneca de cerveja, ale, hidromel ou vinho. Depois que o amuleto restaurar pontos de vida, ele não pode fazê-lo novamente até o próximo amanhecer.',
      ],
    },
  },
]
