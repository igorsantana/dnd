import { pick } from '../i18n'
import { raceKey } from './subclasses'

type L = readonly [string, string]

interface TraitDef {
  name: L
  text: L
}

interface RaceDef {
  /** One-line summary: size, speed, ability scores, source book. */
  info: L
  traits: TraitDef[]
}

export interface RacialTrait {
  name: string
  text: string
}

export interface RacialTraitsView {
  info: string
  traits: RacialTrait[]
}

const T = (name: L, text: L): TraitDef => ({ name, text })

// ---------------------------------------------------------------------------
// Shared trait builders
// ---------------------------------------------------------------------------

const darkvision = (ft: 60 | 120, graysOnly = true): TraitDef => {
  const m = ft === 60 ? '18 m' : '36 m'
  return T(
    ['Visão no Escuro', 'Darkvision'],
    [
      `Enxerga na penumbra a até ${m} (${ft} ft) como se fosse luz plena, e no escuro como se fosse penumbra${graysOnly ? ', mas só distingue tons de cinza' : ''}.`,
      `You see in dim light within ${ft} ft as if it were bright light, and in darkness as if it were dim light${graysOnly ? ' (shades of gray only)' : ''}.`,
    ],
  )
}

const feyAncestry = T(
  ['Ancestral Feérico', 'Fey Ancestry'],
  ['Vantagem em salvaguardas para evitar ou encerrar a condição enfeitiçado.', 'Advantage on saving throws to avoid or end the charmed condition.'],
)

const feyAncestryNoSleep = T(
  ['Ancestral Feérico', 'Fey Ancestry'],
  [
    'Vantagem em salvaguardas contra ser enfeitiçado, e magia não pode colocar você para dormir.',
    "Advantage on saving throws against being charmed, and magic can't put you to sleep.",
  ],
)

const powerfulBuild = T(
  ['Constituição Poderosa', 'Powerful Build'],
  [
    'Conta como um tamanho maior para capacidade de carga e para o peso que pode empurrar, arrastar ou levantar.',
    'You count as one size larger for carrying capacity and the weight you can push, drag or lift.',
  ],
)

const keenSenses = T(['Sentidos Aguçados', 'Keen Senses'], ['Proficiência na perícia Percepção.', 'Proficiency in the Perception skill.'])

const trancePhb = T(
  ['Transe', 'Trance'],
  [
    'Não precisa dormir: medita por 4 horas por dia, semiconsciente, no lugar de 8 horas de sono.',
    "You don't sleep; instead you meditate semiconscious for 4 hours a day (instead of 8 hours of sleep).",
  ],
)

const relentless = T(
  ['Resistência Incansável', 'Relentless Endurance'],
  [
    'Ao cair a 0 PV sem morrer na hora, você pode ficar com 1 PV. Só funciona de novo após um descanso longo.',
    "When reduced to 0 HP but not killed outright, you can drop to 1 HP instead. Once per long rest.",
  ],
)

const MPMM: L = ['Atributos livres: +2/+1 ou +1/+1/+1 (MPMM)', 'Flexible ability scores: +2/+1 or +1/+1/+1 (MPMM)']

// ---------------------------------------------------------------------------
// Races (key = Portuguese name used in the race dropdown)
// ---------------------------------------------------------------------------

const RACES: Record<string, RaceDef> = {
  Aasimar: {
    info: ['Tamanho M ou P · 30 ft (9 m) · ' + MPMM[0], 'Size M or S · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Resistência Celestial', 'Celestial Resistance'], ['Resistência a dano necrótico e radiante.', 'Resistance to necrotic and radiant damage.']),
      darkvision(60),
      T(
        ['Mãos Curativas', 'Healing Hands'],
        [
          'Ação: toca uma criatura e ela recupera PV iguais à soma de d4s em número igual ao seu bônus de proficiência. 1×/descanso longo.',
          'Action: touch a creature; it regains HP equal to a number of d4s equal to your proficiency bonus. Once per long rest.',
        ],
      ),
      T(['Portador da Luz', 'Light Bearer'], ['Você conhece o truque Luz. CAR é o atributo de conjuração dele.', 'You know the light cantrip; Charisma is your spellcasting ability for it.']),
      T(
        ['Revelação Celestial (nível 3)', 'Celestial Revelation (3rd level)'],
        [
          'Ação bônus: transformação por 1 minuto, 1×/descanso longo. Escolha uma ao chegar ao nível 3. Em todas, 1×/turno causa dano extra igual ao bônus de proficiência em um alvo. Alma Radiante: asas, voo = deslocamento (dano radiante). Consumo Radiante: luz 3 m + 3 m e dano radiante igual à proficiência a criaturas a até 3 m no fim de cada turno seu (dano extra radiante). Manto Necrótico: criaturas não aliadas a até 3 m que vejam você fazem salvaguarda de CAR (CD 8 + prof + CAR) ou ficam amedrontadas até o fim do seu próximo turno (dano extra necrótico).',
          'Bonus action: transform for 1 minute, once per long rest. Pick one at 3rd level. All grant once per turn extra damage equal to your proficiency bonus to one target. Radiant Soul: wings, fly speed = walking speed (radiant). Radiant Consumption: 10 ft bright + 10 ft dim light and radiant damage equal to proficiency to creatures within 10 ft at the end of each of your turns (radiant extra). Necrotic Shroud: non-allies within 10 ft that see you make a CHA save (DC 8 + prof + CHA) or are frightened until the end of your next turn (necrotic extra).',
        ],
      ),
    ],
  },
  'Anão da Colina': {
    info: ['Médio · 25 ft (7,5 m), sem redução por armadura pesada · CON +2, SAB +1 (PHB)', 'Medium · 25 ft, not reduced by heavy armor · CON +2, WIS +1 (PHB)'],
    traits: [
      darkvision(60),
      T(['Resiliência Anã', 'Dwarven Resilience'], ['Vantagem em salvaguardas contra veneno e resistência a dano de veneno.', 'Advantage on saves against poison and resistance to poison damage.']),
      T(['Treinamento de Combate Anão', 'Dwarven Combat Training'], ['Proficiência com machado de batalha, machadinha, martelo leve e martelo de guerra.', 'Proficiency with battleaxe, handaxe, light hammer and warhammer.']),
      T(['Proficiência em Ferramentas', 'Tool Proficiency'], ['Proficiência em uma ferramenta de artesão: ferreiro, cervejeiro ou pedreiro.', "Proficiency with one artisan's tool: smith's tools, brewer's supplies or mason's tools."]),
      T(['Perícia em Pedras', 'Stonecunning'], ['Em testes de INT (História) sobre a origem de obras de pedra, você é proficiente e soma o dobro da proficiência.', 'On Intelligence (History) checks about the origin of stonework you count as proficient and add double your proficiency bonus.']),
      T(['Robustez Anã', 'Dwarven Toughness'], ['Seu máximo de PV aumenta em 1 e em +1 a cada nível.', 'Your hit point maximum increases by 1, and by 1 again every level.']),
    ],
  },
  'Anão da Montanha': {
    info: ['Médio · 25 ft (7,5 m), sem redução por armadura pesada · CON +2, FOR +2 (PHB)', 'Medium · 25 ft, not reduced by heavy armor · CON +2, STR +2 (PHB)'],
    traits: [
      darkvision(60),
      T(['Resiliência Anã', 'Dwarven Resilience'], ['Vantagem em salvaguardas contra veneno e resistência a dano de veneno.', 'Advantage on saves against poison and resistance to poison damage.']),
      T(['Treinamento de Combate Anão', 'Dwarven Combat Training'], ['Proficiência com machado de batalha, machadinha, martelo leve e martelo de guerra.', 'Proficiency with battleaxe, handaxe, light hammer and warhammer.']),
      T(['Proficiência em Ferramentas', 'Tool Proficiency'], ['Proficiência em uma ferramenta de artesão: ferreiro, cervejeiro ou pedreiro.', "Proficiency with one artisan's tool: smith's tools, brewer's supplies or mason's tools."]),
      T(['Perícia em Pedras', 'Stonecunning'], ['Em testes de INT (História) sobre a origem de obras de pedra, você é proficiente e soma o dobro da proficiência.', 'On Intelligence (History) checks about the origin of stonework you count as proficient and add double your proficiency bonus.']),
      T(['Treinamento com Armaduras Anãs', 'Dwarven Armor Training'], ['Proficiência com armaduras leves e médias.', 'Proficiency with light and medium armor.']),
    ],
  },
  Bugbear: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como goblinoide.', 'Humanoid; also counts as a goblinoid.']),
      darkvision(60),
      feyAncestry,
      T(['Membros Longos', 'Long-Limbed'], ['Seu alcance em ataques corpo a corpo no seu turno é 1,5 m maior.', 'Your reach on melee attacks on your turn is 5 ft greater.']),
      powerfulBuild,
      T(['Furtivo', 'Sneaky'], ['Proficiência em Furtividade. Passa por espaços de criatura Pequena sem se espremer.', 'Proficiency in Stealth; move through a Small creature’s space without squeezing.']),
      T(['Ataque Surpresa', 'Surprise Attack'], ['Ao acertar uma criatura que ainda não agiu no combate, ela sofre +2d6 de dano.', "If you hit a creature that hasn't taken a turn yet in combat, it takes an extra 2d6 damage."]),
    ],
  },
  Centauro: {
    info: ['Médio · 40 ft (12 m) · ' + MPMM[0], 'Medium · 40 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Feérico.', 'Fey.']),
      T(['Investida', 'Charge'], ['Se você se mover 9 m em linha reta até um alvo e acertá-lo com arma corpo a corpo, pode atacar de imediato com os cascos como ação bônus.', 'If you move 30 ft straight toward a target and hit it with a melee weapon, you can make a hooves attack against it as a bonus action.']),
      T(['Corpo Equino', 'Equine Build'], ['Conta como um tamanho maior para carga e empurrar/arrastar. Escalar que exija mãos e pés custa 4 ft extras por pé (em vez de 1).', 'Count as one size larger for carrying/pushing/dragging. Climbs needing hands and feet cost 4 extra feet per foot (instead of 1).']),
      T(['Cascos', 'Hooves'], ['Ataque desarmado com cascos: 1d6 + FOR de dano de concussão.', 'Unarmed strike with hooves: 1d6 + STR bludgeoning.']),
      T(['Afinidade Natural', 'Natural Affinity'], ['Proficiência em uma perícia: Adestrar Animais, Medicina, Natureza ou Sobrevivência.', 'Proficiency in one of Animal Handling, Medicine, Nature or Survival.']),
    ],
  },
  Changeling: {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Feérico.', 'Fey.']),
      T(['Instintos de Changeling', 'Changeling Instincts'], ['Proficiência em 2 perícias: Enganação, Intuição, Intimidação, Atuação ou Persuasão.', 'Proficiency in two of Deception, Insight, Intimidation, Performance or Persuasion.']),
      T(['Metamorfo', 'Shapechanger'], ['Ação: muda aparência e voz (altura entre Média e Pequena, aparência de outra raça). Não muda estatísticas; roupas e equipamento não mudam. Volta ao normal ao morrer.', 'Action: change appearance and voice (height between Medium and Small, look like another race). No stat changes; gear is unchanged. Reverts when you die.']),
    ],
  },
  Draconato: {
    info: ['Médio · 30 ft (9 m) · FOR +2, CAR +1 (PHB)', 'Medium · 30 ft · STR +2, CHA +1 (PHB)'],
    traits: [
      T(['Ancestral Dracônico', 'Draconic Ancestry'], ['Escolha um dragão: Preto/Cobre (ácido, linha 1,5×9 m, DES) · Azul/Bronze (elétrico, linha, DES) · Latão (fogo, linha, DES) · Ouro/Vermelho (fogo, cone 4,5 m, DES) · Verde (veneno, cone, CON) · Prata/Branco (gelo, cone, CON). Define sopro e resistência.', 'Choose a dragon: Black/Copper (acid, 5×30 ft line, DEX) · Blue/Bronze (lightning, line, DEX) · Brass (fire, line, DEX) · Gold/Red (fire, 15 ft cone, DEX) · Green (poison, cone, CON) · Silver/White (cold, cone, CON). Sets breath and resistance.']),
      T(['Arma de Sopro', 'Breath Weapon'], ['Ação: criaturas na área fazem a salvaguarda (CD 8 + CON + prof); falha: 2d6 (3d6 nível 6, 4d6 nível 11, 5d6 nível 16), sucesso: metade. Recarrega após descanso curto ou longo.', 'Action: creatures in the area make the save (DC 8 + CON + prof); fail: 2d6 (3d6 at 6th, 4d6 at 11th, 5d6 at 16th), success: half. Recharges on a short or long rest.']),
      T(['Resistência a Dano', 'Damage Resistance'], ['Resistência ao tipo de dano da sua ancestralidade dracônica.', 'Resistance to the damage type of your draconic ancestry.']),
    ],
  },
  Duergar: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como anão.', 'Humanoid; also counts as a dwarf.']),
      darkvision(120),
      T(['Magia Duergar', 'Duergar Magic'], ['Nível 3: Aumentar/Reduzir em si mesmo. Nível 5: Invisibilidade em si mesmo. Sem componente material; 1×/descanso longo cada (ou com espaços de magia). INT, SAB ou CAR.', '3rd: enlarge/reduce on yourself. 5th: invisibility on yourself. No material component; once per long rest each (or with spell slots). INT, WIS or CHA.']),
      T(['Resiliência Anã', 'Dwarven Resilience'], ['Vantagem em salvaguardas contra envenenado e resistência a dano de veneno.', 'Advantage on saves against being poisoned and resistance to poison damage.']),
      T(['Fortitude Psiônica', 'Psionic Fortitude'], ['Vantagem em salvaguardas contra enfeitiçado e atordoado.', 'Advantage on saves against being charmed or stunned.']),
    ],
  },
  Eladrin: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como elfo.', 'Humanoid; also counts as an elf.']),
      darkvision(60),
      feyAncestry,
      keenSenses,
      T(['Passo Feérico', 'Fey Step'], ['Ação bônus: teleporta até 9 m para um espaço visível desocupado. Usos: bônus de proficiência/descanso longo. No nível 3 ganha efeito conforme a estação: Outono (2 criaturas a 3 m, SAB ou enfeitiçadas), Inverno (1 criatura a 1,5 m, SAB ou amedrontada), Primavera (teleporta junto uma criatura voluntária), Verão (criaturas a 1,5 m sofrem dano de fogo = proficiência).', 'Bonus action: teleport up to 30 ft to an unoccupied space you can see. Uses: proficiency bonus per long rest. At 3rd level it gains a seasonal effect: Autumn (2 creatures within 10 ft, WIS save or charmed), Winter (1 creature within 5 ft, WIS save or frightened), Spring (teleport a willing creature with you), Summer (creatures within 5 ft take fire damage = proficiency).']),
      T(['Transe', 'Trance'], ['Não precisa dormir; descanso longo em 4 horas de transe. Ao terminar, pode trocar de estação e ganhar 2 proficiências (armas/ferramentas) até o próximo descanso longo.', 'No sleep; long rest in 4 hours of trance. When done you can change season and gain two weapon/tool proficiencies until your next long rest.']),
    ],
  },
  'Elfo Alto': {
    info: ['Médio · 30 ft (9 m) · DES +2, INT +1 (PHB)', 'Medium · 30 ft · DEX +2, INT +1 (PHB)'],
    traits: [
      darkvision(60),
      keenSenses,
      feyAncestryNoSleep,
      trancePhb,
      T(['Treinamento com Armas Élficas', 'Elf Weapon Training'], ['Proficiência com espada longa, espada curta, arco curto e arco longo.', 'Proficiency with longsword, shortsword, shortbow and longbow.']),
      T(['Truque', 'Cantrip'], ['Você conhece um truque da lista de mago. INT é o atributo de conjuração.', 'You know one wizard cantrip; Intelligence is your spellcasting ability.']),
      T(['Idioma Adicional', 'Extra Language'], ['Fala, lê e escreve um idioma extra à sua escolha.', 'You can speak, read and write one extra language.']),
    ],
  },
  'Elfo da Floresta': {
    info: ['Médio · 35 ft (10,5 m) · DES +2, SAB +1 (PHB)', 'Medium · 35 ft · DEX +2, WIS +1 (PHB)'],
    traits: [
      darkvision(60),
      keenSenses,
      feyAncestryNoSleep,
      trancePhb,
      T(['Treinamento com Armas Élficas', 'Elf Weapon Training'], ['Proficiência com espada longa, espada curta, arco curto e arco longo.', 'Proficiency with longsword, shortsword, shortbow and longbow.']),
      T(['Pés Ligeiros', 'Fleet of Foot'], ['Deslocamento base de 35 ft (10,5 m).', 'Base walking speed of 35 ft.']),
      T(['Máscara da Natureza', 'Mask of the Wild'], ['Pode tentar se esconder mesmo quando só levemente obscurecido por folhagem, chuva forte, neve, névoa ou outros fenômenos naturais.', 'You can try to hide when only lightly obscured by foliage, heavy rain, falling snow, mist or other natural phenomena.']),
    ],
  },
  'Elfo Negro (Drow)': {
    info: ['Médio · 30 ft (9 m) · DES +2, CAR +1 (PHB)', 'Medium · 30 ft · DEX +2, CHA +1 (PHB)'],
    traits: [
      T(['Visão no Escuro Superior', 'Superior Darkvision'], ['Enxerga na penumbra a até 36 m (120 ft) como luz plena e no escuro como penumbra, em tons de cinza.', 'See in dim light within 120 ft as bright light and in darkness as dim light (shades of gray).']),
      keenSenses,
      feyAncestryNoSleep,
      trancePhb,
      T(['Sensibilidade à Luz Solar', 'Sunlight Sensitivity'], ['Desvantagem em ataques e em testes de SAB (Percepção) baseados na visão quando você, o alvo ou o que tenta perceber está sob luz solar direta.', 'Disadvantage on attack rolls and sight-based Wisdom (Perception) checks when you, the target or the thing you perceive is in direct sunlight.']),
      T(['Magia Drow', 'Drow Magic'], ['Truque Luzes Dançantes. Nível 3: Fogo das Fadas 1×/descanso longo. Nível 5: Escuridão 1×/descanso longo. CAR é o atributo.', 'Dancing lights cantrip. 3rd: faerie fire once per long rest. 5th: darkness once per long rest. Charisma is the ability.']),
      T(['Treinamento com Armas Drow', 'Drow Weapon Training'], ['Proficiência com rapieira, espada curta e besta de mão.', 'Proficiency with rapier, shortsword and hand crossbow.']),
    ],
  },
  Fada: {
    info: ['Pequeno · 30 ft (9 m) + voo · ' + MPMM[0], 'Small · 30 ft + flying · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Feérico.', 'Fey.']),
      T(['Magia de Fada', 'Fairy Magic'], ['Truque Druidismo. Nível 3: Fogo das Fadas. Nível 5: Aumentar/Reduzir. Cada magia 1×/descanso longo (ou com espaços). INT, SAB ou CAR.', 'Druidcraft cantrip. 3rd: faerie fire. 5th: enlarge/reduce. Each once per long rest (or with spell slots). INT, WIS or CHA.']),
      T(['Voo', 'Flight'], ['Deslocamento de voo igual ao de caminhada. Não funciona com armadura média ou pesada.', "Flying speed equal to your walking speed. Can't use it in medium or heavy armor."]),
    ],
  },
  Firbolg: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Magia Firbolg', 'Firbolg Magic'], ['Detectar Magia e Disfarçar-se (pode parecer até 90 cm mais baixo ou alto). Cada uma 1×/descanso longo (ou com espaços). INT, SAB ou CAR.', 'Detect magic and disguise self (can appear up to 3 ft shorter or taller). Each once per long rest (or with spell slots). INT, WIS or CHA.']),
      T(['Passo Oculto', 'Hidden Step'], ['Ação bônus: fica invisível até o início do seu próximo turno ou até atacar, causar dano ou forçar uma salvaguarda. Usos: bônus de proficiência/descanso longo.', 'Bonus action: turn invisible until the start of your next turn or until you attack, deal damage or force a save. Uses: proficiency bonus per long rest.']),
      powerfulBuild,
      T(['Fala da Fera e da Folha', 'Speech of Beast and Leaf'], ['Comunica-se de forma limitada com Bestas, Plantas e vegetação. Vantagem em testes de CAR para influenciá-las.', 'Communicate in a limited way with Beasts, Plants and vegetation; advantage on Charisma checks to influence them.']),
    ],
  },
  'Forjado Bélico (Warforged)': {
    info: ['Médio · 30 ft (9 m) · CON +2 e +1 em outro (ERLW)', 'Medium · 30 ft · CON +2 and +1 to another (ERLW)'],
    traits: [
      T(['Resiliência Construída', 'Constructed Resilience'], ['Vantagem contra envenenado, resistência a veneno, imune a doenças. Não precisa comer, beber, respirar nem dormir (magia não o põe para dormir).', "Advantage vs poison, poison resistance, immune to disease. You don't need to eat, drink, breathe or sleep (magic can't put you to sleep)."]),
      T(['Descanso do Sentinela', "Sentry's Rest"], ['No descanso longo fica 6 horas inerte e imóvel, mas consciente (vê e ouve normalmente).', 'On a long rest you spend 6 hours inactive and motionless, but still aware (see and hear normally).']),
      T(['Proteção Integrada', 'Integrated Protection'], ['+1 de CA. Armaduras precisam de 1 hora para vestir ou tirar; incorporadas ao corpo, não podem ser removidas contra a sua vontade.', '+1 AC. Armor takes 1 hour to don or doff; once incorporated it cannot be removed against your will.']),
      T(['Projeto Especializado', 'Specialized Design'], ['Uma proficiência em perícia e uma em ferramenta, à escolha.', 'One skill proficiency and one tool proficiency of your choice.']),
    ],
  },
  'Genasi do Ar': {
    info: ['M ou P · 35 ft (10,5 m) · ' + MPMM[0], 'M or S · 35 ft · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Respiração Interminável', 'Unending Breath'], ['Prende a respiração indefinidamente enquanto não estiver incapacitado.', 'Hold your breath indefinitely while not incapacitated.']),
      T(['Resistência a Elétrico', 'Lightning Resistance'], ['Resistência a dano elétrico.', 'Resistance to lightning damage.']),
      T(['Misturar-se ao Vento', 'Mingle with the Wind'], ['Truque Toque Chocante. Nível 3: Queda Suave. Nível 5: Levitação (sem componente material, 1×/descanso longo cada). INT, SAB ou CAR.', 'Shocking grasp cantrip. 3rd: feather fall. 5th: levitate (no material component, once per long rest each). INT, WIS or CHA.']),
    ],
  },
  'Genasi da Água': {
    info: ['M ou P · 30 ft (9 m) + natação · ' + MPMM[0], 'M or S · 30 ft + swim · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Resistência a Ácido', 'Acid Resistance'], ['Resistência a dano ácido.', 'Resistance to acid damage.']),
      T(['Anfíbio', 'Amphibious'], ['Respira ar e água.', 'You can breathe air and water.']),
      T(['Natação', 'Swim'], ['Deslocamento de natação igual ao de caminhada.', 'Swimming speed equal to your walking speed.']),
      T(['Chamado da Onda', 'Call to the Wave'], ['Truque Respingo Ácido. Nível 3: Criar ou Destruir Água. Nível 5: Caminhar na Água (1×/descanso longo cada). INT, SAB ou CAR.', 'Acid splash cantrip. 3rd: create or destroy water. 5th: water walk (once per long rest each). INT, WIS or CHA.']),
    ],
  },
  'Genasi do Fogo': {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Resistência a Fogo', 'Fire Resistance'], ['Resistência a dano de fogo.', 'Resistance to fire damage.']),
      T(['Alcançar a Chama', 'Reach to the Blaze'], ['Truque Produzir Chamas. Nível 3: Mãos Flamejantes. Nível 5: Lâmina de Fogo (sem material, 1×/descanso longo cada). INT, SAB ou CAR.', 'Produce flame cantrip. 3rd: burning hands. 5th: flame blade (no material, once per long rest each). INT, WIS or CHA.']),
    ],
  },
  'Genasi da Terra': {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Andar na Terra', 'Earth Walk'], ['Move-se por terreno difícil sem custo extra de movimento (andando no chão).', 'Ignore difficult terrain when moving on the ground or a floor.']),
      T(['Fundir-se à Pedra', 'Merge with Stone'], ['Truque Proteção contra Lâminas (também como ação bônus, bônus de proficiência vezes/descanso longo). Nível 5: Passos Sem Rastro (1×/descanso longo). INT, SAB ou CAR.', 'Blade ward cantrip (also as a bonus action, proficiency-bonus times per long rest). 5th: pass without trace (once per long rest). INT, WIS or CHA.']),
    ],
  },
  Githyanki: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Conhecimento Astral', 'Astral Knowledge'], ['A cada descanso longo ganha proficiência em 1 perícia e 1 arma ou ferramenta à escolha, até o próximo descanso longo.', 'After each long rest gain one skill and one weapon/tool proficiency of your choice until your next long rest.']),
      T(['Psiônica Githyanki', 'Githyanki Psionics'], ['Truque Mãos Mágicas (mão invisível). Nível 3: Salto. Nível 5: Passo Nebuloso. 1×/descanso longo cada (ou com espaços). INT, SAB ou CAR.', 'Mage hand cantrip (invisible hand). 3rd: jump. 5th: misty step. Once per long rest each (or with spell slots). INT, WIS or CHA.']),
      T(['Resiliência Psíquica', 'Psychic Resilience'], ['Resistência a dano psíquico.', 'Resistance to psychic damage.']),
    ],
  },
  Githzerai: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Psiônica Githzerai', 'Githzerai Psionics'], ['Truque Mãos Mágicas (mão invisível). Nível 3: Escudo Arcano. Nível 5: Detectar Pensamentos. 1×/descanso longo cada (ou com espaços). INT, SAB ou CAR.', 'Mage hand cantrip (invisible hand). 3rd: shield. 5th: detect thoughts. Once per long rest each (or with spell slots). INT, WIS or CHA.']),
      T(['Disciplina Mental', 'Mental Discipline'], ['Vantagem em salvaguardas contra enfeitiçado e amedrontado.', 'Advantage on saves against being charmed or frightened.']),
      T(['Resiliência Psíquica', 'Psychic Resilience'], ['Resistência a dano psíquico.', 'Resistance to psychic damage.']),
    ],
  },
  'Gnomo da Floresta': {
    info: ['Pequeno · 25 ft (7,5 m) · INT +2, DES +1 (PHB)', 'Small · 25 ft · INT +2, DEX +1 (PHB)'],
    traits: [
      darkvision(60),
      T(['Astúcia Gnômica', 'Gnome Cunning'], ['Vantagem em salvaguardas de INT, SAB e CAR contra magia.', 'Advantage on INT, WIS and CHA saving throws against magic.']),
      T(['Ilusionista Nato', 'Natural Illusionist'], ['Conhece o truque Ilusão Menor. INT é o atributo.', 'You know the minor illusion cantrip; Intelligence is the ability.']),
      T(['Falar com Pequenas Bestas', 'Speak with Small Beasts'], ['Comunica ideias simples a Bestas Pequenas ou menores por sons e gestos.', 'Communicate simple ideas to Small or smaller beasts with sounds and gestures.']),
    ],
  },
  'Gnomo das Rochas': {
    info: ['Pequeno · 25 ft (7,5 m) · INT +2, CON +1 (PHB)', 'Small · 25 ft · INT +2, CON +1 (PHB)'],
    traits: [
      darkvision(60),
      T(['Astúcia Gnômica', 'Gnome Cunning'], ['Vantagem em salvaguardas de INT, SAB e CAR contra magia.', 'Advantage on INT, WIS and CHA saving throws against magic.']),
      T(['Conhecimento de Artífice', "Artificer's Lore"], ['Em testes de INT (História) sobre itens mágicos, objetos alquímicos ou dispositivos tecnológicos, soma o dobro da proficiência.', 'On INT (History) checks about magic items, alchemical objects or technological devices, add double proficiency.']),
      T(['Engenhoqueiro', 'Tinker'], ['Proficiência com ferramentas de engenhoqueiro. 1 hora e 10 po para criar um dispositivo mecânico Miúdo (CA 5, 1 PV) que dura 24 h: caixa de música, acendedor ou brinquedo de corda.', "Proficiency with tinker's tools. 1 hour and 10 gp to build a Tiny clockwork device (AC 5, 1 HP) lasting 24 h: music box, fire starter or clockwork toy."]),
    ],
  },
  'Gnomo das Profundezas': {
    info: ['Pequeno · 30 ft (9 m) · ' + MPMM[0], 'Small · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como gnomo.', 'Humanoid; also counts as a gnome.']),
      darkvision(120),
      T(['Dádiva dos Svirfneblin', 'Gift of the Svirfneblin'], ['Nível 3: Disfarçar-se. Nível 5: Não Detecção (sem material). 1×/descanso longo cada (ou com espaços). INT, SAB ou CAR.', '3rd: disguise self. 5th: nondetection (no material). Once per long rest each (or with spell slots). INT, WIS or CHA.']),
      T(['Resistência Mágica Gnômica', 'Gnomish Magic Resistance'], ['Vantagem em salvaguardas de INT, SAB e CAR contra magias.', 'Advantage on INT, WIS and CHA saving throws against spells.']),
      T(['Camuflagem dos Svirfneblin', 'Svirfneblin Camouflage'], ['Vantagem em um teste de DES (Furtividade). Usos: bônus de proficiência/descanso longo.', 'Advantage on a Dexterity (Stealth) check. Uses: proficiency bonus per long rest.']),
    ],
  },
  Goblin: {
    info: ['Pequeno · 30 ft (9 m) · ' + MPMM[0], 'Small · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como goblinoide.', 'Humanoid; also counts as a goblinoid.']),
      darkvision(60),
      feyAncestry,
      T(['Fúria dos Pequenos', 'Fury of the Small'], ['Ao causar dano com ataque ou magia a uma criatura maior que você, +dano extra igual à proficiência. 1×/turno; usos: proficiência/descanso longo.', 'When you damage a creature larger than you with an attack or spell, add extra damage equal to your proficiency bonus. Once per turn; uses: proficiency per long rest.']),
      T(['Fuga Ágil', 'Nimble Escape'], ['Desengajar ou Esconder-se como ação bônus em cada turno seu.', 'Take Disengage or Hide as a bonus action on each of your turns.']),
    ],
  },
  Golias: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Pequeno Gigante', 'Little Giant'], ['Proficiência em Atletismo; conta como um tamanho maior para carga e empurrar/arrastar/levantar.', 'Proficiency in Athletics; count as one size larger for carrying and pushing/dragging/lifting.']),
      T(['Nascido nas Montanhas', 'Mountain Born'], ['Resistência a dano de frio e aclimatado a grandes altitudes.', 'Resistance to cold damage; acclimated to high altitude.']),
      T(['Resistência da Pedra', "Stone's Endurance"], ['Reação ao sofrer dano: role 1d12 + CON e reduza o dano nesse total. Usos: proficiência/descanso longo.', 'Reaction when you take damage: roll 1d12 + CON and reduce the damage by that total. Uses: proficiency per long rest.']),
    ],
  },
  Halfling: {
    info: ['Pequeno · 25 ft (7,5 m) · DES +2 (PHB)', 'Small · 25 ft · DEX +2 (PHB)'],
    traits: [
      T(['Sortudo', 'Lucky'], ['Ao tirar 1 natural em ataque, teste de atributo ou salvaguarda, pode rolar de novo e usar o novo resultado.', 'When you roll a 1 on an attack, ability check or saving throw, reroll and use the new roll.']),
      T(['Corajoso', 'Brave'], ['Vantagem em salvaguardas contra amedrontado.', 'Advantage on saves against being frightened.']),
      T(['Agilidade Halfling', 'Halfling Nimbleness'], ['Pode atravessar o espaço de criaturas maiores que você.', 'You can move through the space of any creature larger than you.']),
    ],
  },
  'Halfling Pés-Leves': {
    info: ['Pequeno · 25 ft (7,5 m) · DES +2, CAR +1 (PHB)', 'Small · 25 ft · DEX +2, CHA +1 (PHB)'],
    traits: [
      T(['Sortudo', 'Lucky'], ['Ao tirar 1 natural em ataque, teste de atributo ou salvaguarda, pode rolar de novo e usar o novo resultado.', 'When you roll a 1 on an attack, ability check or saving throw, reroll and use the new roll.']),
      T(['Corajoso', 'Brave'], ['Vantagem em salvaguardas contra amedrontado.', 'Advantage on saves against being frightened.']),
      T(['Agilidade Halfling', 'Halfling Nimbleness'], ['Pode atravessar o espaço de criaturas maiores que você.', 'You can move through the space of any creature larger than you.']),
      T(['Furtividade Natural', 'Naturally Stealthy'], ['Pode tentar se esconder atrás de uma criatura pelo menos um tamanho maior que você.', 'You can try to hide behind a creature at least one size larger than you.']),
    ],
  },
  'Halfling Robusto': {
    info: ['Pequeno · 25 ft (7,5 m) · DES +2, CON +1 (PHB)', 'Small · 25 ft · DEX +2, CON +1 (PHB)'],
    traits: [
      T(['Sortudo', 'Lucky'], ['Ao tirar 1 natural em ataque, teste de atributo ou salvaguarda, pode rolar de novo e usar o novo resultado.', 'When you roll a 1 on an attack, ability check or saving throw, reroll and use the new roll.']),
      T(['Corajoso', 'Brave'], ['Vantagem em salvaguardas contra amedrontado.', 'Advantage on saves against being frightened.']),
      T(['Agilidade Halfling', 'Halfling Nimbleness'], ['Pode atravessar o espaço de criaturas maiores que você.', 'You can move through the space of any creature larger than you.']),
      T(['Resiliência Robusta', 'Stout Resilience'], ['Vantagem em salvaguardas contra veneno e resistência a dano de veneno.', 'Advantage on saves against poison and resistance to poison damage.']),
    ],
  },
  Harengon: {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Gatilho de Lebre', 'Hare-Trigger'], ['Soma o bônus de proficiência às jogadas de iniciativa.', 'Add your proficiency bonus to initiative rolls.']),
      T(['Sentidos Leporinos', 'Leporine Senses'], ['Proficiência em Percepção.', 'Proficiency in Perception.']),
      T(['Pés de Sorte', 'Lucky Footwork'], ['Reação ao falhar numa salvaguarda de DES: some 1d4 ao resultado (não se caído ou deslocamento 0).', "Reaction when you fail a DEX save: add 1d4 (not while prone or with speed 0)."]),
      T(['Salto de Coelho', 'Rabbit Hop'], ['Ação bônus: salta 5 ft × proficiência sem provocar ataques de oportunidade. Usos: proficiência/descanso longo.', 'Bonus action: jump 5 ft × proficiency bonus without opportunity attacks. Uses: proficiency per long rest.']),
    ],
  },
  Hobgoblin: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como goblinoide.', 'Humanoid; also counts as a goblinoid.']),
      darkvision(60),
      feyAncestry,
      T(['Dádiva Feérica', 'Fey Gift'], ['Ação Ajudar como ação bônus (proficiência vezes/descanso longo). Nível 3: escolha a cada uso: PV temporários 1d6 + prof para ambos · +3 m de deslocamento até seu próximo turno · o aliado que acertar impõe desvantagem no próximo ataque do alvo.', 'Take the Help action as a bonus action (proficiency times per long rest). 3rd level: choose each use: 1d6 + prof temp HP for both · +10 ft speed until your next turn · the ally’s first hit gives the target disadvantage on its next attack.']),
      T(['Fortuna dos Muitos', 'Fortune from the Many'], ['Ao errar um ataque ou falhar num teste/salvaguarda, soma um bônus igual ao número de aliados que você vê a até 9 m (máx. +3). Usos: proficiência/descanso longo.', 'When you miss an attack or fail a check/save, add a bonus equal to allies you can see within 30 ft (max +3). Uses: proficiency per long rest.']),
    ],
  },
  Humano: {
    info: ['Médio · 30 ft (9 m) · +1 em todos os atributos (PHB)', 'Medium · 30 ft · +1 to all ability scores (PHB)'],
    traits: [
      T(['Idioma Adicional', 'Extra Language'], ['Fala, lê e escreve Comum e um idioma extra à sua escolha.', 'Speak, read and write Common and one extra language.']),
      T(['Versátil', 'Versatile'], ['Sem traços especiais além dos aumentos de atributo, idioma e tamanho — escolha "Humano (Variante)" para perícia e talento.', 'No special traits beyond ability scores, language and size — pick "Human (Variant)" for a skill and a feat.']),
    ],
  },
  'Humano (Variante)': {
    info: ['Médio · 30 ft (9 m) · +1 em dois atributos à escolha (PHB)', 'Medium · 30 ft · +1 to two ability scores of your choice (PHB)'],
    traits: [
      T(['Perícia', 'Skills'], ['Proficiência em uma perícia à escolha.', 'Proficiency in one skill of your choice.']),
      T(['Talento', 'Feat'], ['Um talento à sua escolha.', 'One feat of your choice.']),
      T(['Idioma Adicional', 'Extra Language'], ['Fala, lê e escreve Comum e um idioma extra à sua escolha.', 'Speak, read and write Common and one extra language.']),
    ],
  },
  Kenku: {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Duplicação Especializada', 'Expert Duplication'], ['Vantagem em testes para copiar escritos ou obras de artesanato com fidelidade.', 'Advantage on checks to make an exact copy of writing or craftwork.']),
      T(['Memória Kenku', 'Kenku Recall'], ['Proficiência em 2 perícias à escolha. Ao testar uma perícia proficiente, pode dar a si vantagem antes de rolar (proficiência vezes/descanso longo).', 'Proficiency in two skills. When making a check with a proficient skill you can give yourself advantage before rolling (proficiency times per long rest).']),
      T(['Mimetismo', 'Mimicry'], ['Imita sons e vozes que ouviu. Notar a imitação exige teste de SAB (Intuição) contra CD 8 + prof + CAR.', 'Mimic sounds and voices you have heard. Detecting it takes a Wisdom (Insight) check vs DC 8 + prof + CHA.']),
    ],
  },
  Kobold: {
    info: ['Pequeno · 30 ft (9 m) · ' + MPMM[0], 'Small · 30 ft · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Grito Dracônico', 'Draconic Cry'], ['Ação bônus: aliados e você têm vantagem em ataques contra inimigos a até 3 m que o ouçam, até o início do seu próximo turno. Usos: proficiência/descanso longo.', 'Bonus action: you and allies have advantage on attacks against enemies within 10 ft that can hear you until your next turn. Uses: proficiency per long rest.']),
      T(['Legado Kobold', 'Kobold Legacy'], ['Escolha: Astúcia (1 perícia: Arcanismo, Investigação, Medicina, Prestidigitação ou Sobrevivência), Desafio (vantagem contra amedrontado) ou Feitiçaria Dracônica (um truque de feiticeiro).', 'Choose: Craftiness (one of Arcana, Investigation, Medicine, Sleight of Hand, Survival), Defiance (advantage vs frightened) or Draconic Sorcery (a sorcerer cantrip).']),
    ],
  },
  Leonino: {
    info: ['Médio · 35 ft (10,5 m) · CON +2, FOR +1 (MOT)', 'Medium · 35 ft · CON +2, STR +1 (MOT)'],
    traits: [
      darkvision(60),
      T(['Garras', 'Claws'], ['Ataques desarmados com garras: 1d4 + FOR de dano cortante.', 'Unarmed strikes with claws: 1d4 + STR slashing.']),
      T(['Instintos de Caçador', "Hunter's Instincts"], ['Proficiência em uma perícia: Atletismo, Intimidação, Percepção ou Sobrevivência.', 'Proficiency in one of Athletics, Intimidation, Perception or Survival.']),
      T(['Rugido Ameaçador', 'Daunting Roar'], ['Ação bônus: criaturas à sua escolha a até 3 m que o ouçam fazem salvaguarda de SAB (CD 8 + prof + CON) ou ficam amedrontadas até o fim do seu próximo turno. 1×/descanso curto ou longo.', 'Bonus action: creatures of your choice within 10 ft that hear you make a WIS save (DC 8 + prof + CON) or are frightened until the end of your next turn. Once per short or long rest.']),
    ],
  },
  Loxodon: {
    info: ['Médio · 30 ft (9 m) · CON +2, SAB +1 (GGR)', 'Medium · 30 ft · CON +2, WIS +1 (GGR)'],
    traits: [
      powerfulBuild,
      T(['Serenidade Loxodon', 'Loxodon Serenity'], ['Vantagem em salvaguardas contra enfeitiçado e amedrontado.', 'Advantage on saves against being charmed or frightened.']),
      T(['Armadura Natural', 'Natural Armor'], ['Sem armadura: CA 12 + CON. Pode usar se a armadura vestida der CA menor; escudo vale normalmente.', "Without armor your AC is 12 + CON. You can use it if worn armor would be worse; shields apply normally."]),
      T(['Tromba', 'Trunk'], ['Alcance 1,5 m; levanta 5× sua FOR em libras; pega, solta, segura, empurra ou puxa objetos e faz tarefas simples; serve de snorkel.', 'Reach 5 ft; lifts 5× STR score in pounds; grab, drop, hold, push or pull objects and do simple tasks; works as a snorkel.']),
      T(['Olfato Aguçado', 'Keen Smell'], ['Vantagem em testes de SAB (Percepção), SAB (Sobrevivência) e INT (Investigação) ligados ao olfato.', 'Advantage on WIS (Perception), WIS (Survival) and INT (Investigation) checks involving smell.']),
    ],
  },
  'Meio-Elfo': {
    info: ['Médio · 30 ft (9 m) · CAR +2 e +1 em dois outros (PHB)', 'Medium · 30 ft · CHA +2 and +1 to two others (PHB)'],
    traits: [
      darkvision(60),
      feyAncestryNoSleep,
      T(['Versatilidade em Perícias', 'Skill Versatility'], ['Proficiência em duas perícias à sua escolha.', 'Proficiency in two skills of your choice.']),
      T(['Idioma Adicional', 'Extra Language'], ['Fala, lê e escreve Comum, Élfico e um idioma extra à sua escolha.', 'Speak, read and write Common, Elvish and one extra language.']),
    ],
  },
  'Meio-Orc': {
    info: ['Médio · 30 ft (9 m) · FOR +2, CON +1 (PHB)', 'Medium · 30 ft · STR +2, CON +1 (PHB)'],
    traits: [
      darkvision(60),
      T(['Ameaçador', 'Menacing'], ['Proficiência em Intimidação.', 'Proficiency in Intimidation.']),
      relentless,
      T(['Ataques Selvagens', 'Savage Attacks'], ['Em um acerto crítico com arma corpo a corpo, role um dado de dano da arma a mais e some ao dano extra.', "On a critical hit with a melee weapon, roll one of the weapon's damage dice one additional time and add it."]),
    ],
  },
  Minotauro: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Chifres', 'Horns'], ['Ataques desarmados com chifres: 1d6 + FOR de dano perfurante.', 'Unarmed strikes with horns: 1d6 + STR piercing.']),
      T(['Investida de Chifres', 'Goring Rush'], ['Após Correr e mover 6 m ou mais, ataque com os chifres como ação bônus.', 'After taking Dash and moving at least 20 ft, make a horns attack as a bonus action.']),
      T(['Chifres Martelantes', 'Hammering Horns'], ['Após acertar um ataque corpo a corpo na ação Atacar, ação bônus para empurrar o alvo até 3 m (salvaguarda de FOR CD 8 + prof + FOR; alvo até um tamanho maior).', 'After hitting with a melee attack on the Attack action, bonus action to push the target up to 10 ft (STR save DC 8 + prof + STR; target up to one size larger).']),
      T(['Memória do Labirinto', 'Labyrinthine Recall'], ['Sempre sabe onde fica o norte; vantagem em SAB (Sobrevivência) para navegar ou rastrear.', 'Always know north; advantage on WIS (Survival) to navigate or track.']),
    ],
  },
  Orc: {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Surto de Adrenalina', 'Adrenaline Rush'], ['Correr como ação bônus e ganha PV temporários = proficiência. Usos: proficiência/descanso curto ou longo.', 'Dash as a bonus action and gain temp HP = proficiency bonus. Uses: proficiency per short or long rest.']),
      darkvision(60),
      powerfulBuild,
      relentless,
    ],
  },
  Owlin: {
    info: ['M ou P · 30 ft (9 m) + voo · ' + MPMM[0], 'M or S · 30 ft + flying · ' + MPMM[1]],
    traits: [
      darkvision(120),
      T(['Voo', 'Flight'], ['Deslocamento de voo igual ao de caminhada. Não funciona com armadura média ou pesada.', "Flying speed equal to your walking speed. Can't use it in medium or heavy armor."]),
      T(['Penas Silenciosas', 'Silent Feathers'], ['Proficiência em Furtividade.', 'Proficiency in Stealth.']),
    ],
  },
  'Povo-Lagarto': {
    info: ['Médio · 30 ft (9 m) + natação · ' + MPMM[0], 'Medium · 30 ft + swim · ' + MPMM[1]],
    traits: [
      T(['Mordida', 'Bite'], ['Ataque desarmado com presas: 1d6 + FOR de dano cortante.', 'Unarmed strike with fangs: 1d6 + STR slashing.']),
      T(['Prender o Fôlego', 'Hold Breath'], ['Prende a respiração por até 15 minutos.', 'Hold your breath for up to 15 minutes.']),
      T(['Mandíbulas Famintas', 'Hungry Jaws'], ['Ação bônus: ataque especial com a Mordida; se acertar, causa o dano normal e você ganha PV temporários = proficiência. Usos: proficiência/descanso longo.', 'Bonus action: special Bite attack; on a hit it deals normal damage and you gain temp HP = proficiency. Uses: proficiency per long rest.']),
      T(['Armadura Natural', 'Natural Armor'], ['Sem armadura: CA 13 + DES.', 'Without armor your AC is 13 + DEX.']),
      T(['Intuição da Natureza', "Nature's Intuition"], ['Proficiência em 2 perícias: Adestrar Animais, Medicina, Natureza, Percepção, Furtividade ou Sobrevivência.', 'Proficiency in two of Animal Handling, Medicine, Nature, Perception, Stealth or Survival.']),
    ],
  },
  Sátiro: {
    info: ['Médio · 35 ft (10,5 m) · ' + MPMM[0], 'Medium · 35 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Feérico.', 'Fey.']),
      T(['Cabeçada', 'Ram'], ['Ataque desarmado com cabeça e chifres: 1d6 + FOR de concussão.', 'Unarmed strike with head and horns: 1d6 + STR bludgeoning.']),
      T(['Resistência à Magia', 'Magic Resistance'], ['Vantagem em salvaguardas contra magias.', 'Advantage on saves against spells.']),
      T(['Saltos Alegres', 'Mirthful Leaps'], ['Em saltos em distância ou altura, role 1d8 e some aos pés saltados (mesmo parado).', 'On long or high jumps, roll 1d8 and add it to the feet covered (even standing).']),
      T(['Festeiro', 'Reveler'], ['Proficiência em Atuação e Persuasão e em um instrumento musical.', 'Proficiency in Performance and Persuasion and one musical instrument.']),
    ],
  },
  'Shadar-kai': {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Tipo de Criatura', 'Creature Type'], ['Humanoide, também conta como elfo.', 'Humanoid; also counts as an elf.']),
      darkvision(60),
      feyAncestry,
      keenSenses,
      T(['Resistência Necrótica', 'Necrotic Resistance'], ['Resistência a dano necrótico.', 'Resistance to necrotic damage.']),
      T(['Bênção da Rainha Corvo', 'Blessing of the Raven Queen'], ['Ação bônus: teleporta até 9 m para um espaço visível desocupado. Usos: proficiência/descanso longo. Nível 3: resistência a todo dano até o início do seu próximo turno ao teleportar.', 'Bonus action: teleport up to 30 ft to an unoccupied space you can see. Uses: proficiency per long rest. 3rd level: resistance to all damage until your next turn when you teleport.']),
      T(['Transe', 'Trance'], ['Não precisa dormir; descanso longo em 4 horas de transe. Ao terminar ganha 2 proficiências (armas/ferramentas) até o próximo descanso longo.', 'No sleep; long rest in 4 hours of trance. When done gain two weapon/tool proficiencies until your next long rest.']),
    ],
  },
  Shifter: {
    info: ['Médio · 30 ft (9 m) · varia pelo tipo: Pele de Fera, Dentes Longos, Passo Veloz ou Caça Selvagem (ERLW)', 'Medium · 30 ft · varies by type: Beasthide, Longtooth, Swiftstride or Wildhunt (ERLW)'],
    traits: [
      darkvision(60),
      T(['Transformar-se', 'Shifting'], ['Ação bônus: forma bestial por 1 minuto; ganha PV temporários = nível + CON. 1×/descanso curto ou longo, e ganha o benefício do seu tipo.', 'Bonus action: bestial form for 1 minute; gain temp HP = level + CON. Once per short or long rest, plus a benefit from your type.']),
      T(['Pele de Fera (CON +2, FOR +1)', 'Beasthide (CON +2, STR +1)'], ['Atletismo. Ao transformar: +1d6 PV temporários e +1 de CA enquanto transformado.', 'Athletics. When shifting: +1d6 temp HP and +1 AC while shifted.']),
      T(['Dentes Longos (FOR +2, DES +1)', 'Longtooth (STR +2, DEX +1)'], ['Intimidação. Transformado: mordida como ação bônus, 1d6 + FOR perfurante.', 'Intimidation. While shifted: bite as a bonus action, 1d6 + STR piercing.']),
      T(['Passo Veloz (DES +2, CAR +1)', 'Swiftstride (DEX +2, CHA +1)'], ['Acrobacia. Transformado: +3 m de deslocamento e move 3 m como reação quando uma criatura termina o turno a 1,5 m, sem provocar.', 'Acrobatics. While shifted: +10 ft speed and move 10 ft as a reaction when a creature ends its turn within 5 ft, no opportunity attacks.']),
      T(['Caça Selvagem (SAB +2, DES +1)', 'Wildhunt (WIS +2, DEX +1)'], ['Sobrevivência. Transformado: vantagem em testes de SAB e nenhuma criatura a 9 m tem vantagem em ataques contra você.', 'Survival. While shifted: advantage on WIS checks and no creature within 30 ft has advantage on attacks against you.']),
    ],
  },
  Tabaxi: {
    info: ['M ou P · 30 ft (9 m) + escalada · ' + MPMM[0], 'M or S · 30 ft + climb · ' + MPMM[1]],
    traits: [
      T(['Garras de Gato', "Cat's Claws"], ['Ataque desarmado com garras: 1d6 + FOR de dano cortante.', 'Unarmed strike with claws: 1d6 + STR slashing.']),
      T(['Talento Felino', "Cat's Talent"], ['Proficiência em Percepção e Furtividade.', 'Proficiency in Perception and Stealth.']),
      darkvision(60),
      T(['Agilidade Felina', 'Feline Agility'], ['Ao se mover no combate, dobra seu deslocamento até o fim do turno. Só volta a usar após se mover 0 ft em um turno seu.', "When you move in combat, double your speed until end of turn. Can't use again until you move 0 feet on one of your turns."]),
    ],
  },
  Tiefling: {
    info: ['Médio · 30 ft (9 m) · CAR +2, INT +1 (PHB)', 'Medium · 30 ft · CHA +2, INT +1 (PHB)'],
    traits: [
      darkvision(60),
      T(['Resistência Infernal', 'Hellish Resistance'], ['Resistência a dano de fogo.', 'Resistance to fire damage.']),
      T(['Legado Infernal', 'Infernal Legacy'], ['Truque Taumaturgia. Nível 3: Repreensão Infernal (nível 2). Nível 5: Escuridão. 1×/descanso longo cada. CAR é o atributo.', 'Thaumaturgy cantrip. 3rd: hellish rebuke (as 2nd level). 5th: darkness. Once per long rest each. Charisma is the ability.']),
    ],
  },
  Tortle: {
    info: ['M ou P · 30 ft (9 m) · ' + MPMM[0], 'M or S · 30 ft · ' + MPMM[1]],
    traits: [
      T(['Garras', 'Claws'], ['Ataque desarmado com garras: 1d6 + FOR de dano cortante.', 'Unarmed strike with claws: 1d6 + STR slashing.']),
      T(['Prender o Fôlego', 'Hold Breath'], ['Prende a respiração por até 1 hora.', 'Hold your breath for up to 1 hour.']),
      T(['Armadura Natural', 'Natural Armor'], ['CA base 17 (DES não afeta). Não pode vestir armadura; escudo vale normalmente.', "Base AC 17 (DEX doesn't apply). You can't wear armor; shields work normally."]),
      T(['Intuição da Natureza', "Nature's Intuition"], ['Proficiência em uma perícia: Adestrar Animais, Medicina, Natureza, Percepção, Furtividade ou Sobrevivência.', 'Proficiency in one of Animal Handling, Medicine, Nature, Perception, Stealth or Survival.']),
      T(['Defesa do Casco', 'Shell Defense'], ['Ação: recolhe-se ao casco: +4 de CA e vantagem em salvaguardas de FOR e CON, mas fica caído, deslocamento 0 e desvantagem em DES. Ação bônus para sair.', 'Action: withdraw into your shell: +4 AC and advantage on STR/CON saves, but you are prone, speed 0 and disadvantage on DEX saves. Bonus action to emerge.']),
    ],
  },
  Tritão: {
    info: ['Médio · 30 ft (9 m) + natação · ' + MPMM[0], 'Medium · 30 ft + swim · ' + MPMM[1]],
    traits: [
      T(['Anfíbio', 'Amphibious'], ['Respira ar e água.', 'You can breathe air and water.']),
      T(['Controlar Ar e Água', 'Control Air and Water'], ['Névoa. Nível 3: Lufada de Vento. Nível 5: Caminhar na Água. 1×/descanso longo cada. INT, SAB ou CAR.', 'Fog cloud. 3rd: gust of wind. 5th: water walk. Once per long rest each. INT, WIS or CHA.']),
      darkvision(60),
      T(['Emissário do Mar', 'Emissary of the Sea'], ['Comunica ideias simples a Bestas, Elementais e Monstruosidades com deslocamento de natação.', 'Communicate simple ideas to Beasts, Elementals and Monstrosities with a swimming speed.']),
      T(['Guardião das Profundezas', 'Guardian of the Depths'], ['Resistência a dano de frio.', 'Resistance to cold damage.']),
    ],
  },
  'Yuan-ti': {
    info: ['Médio · 30 ft (9 m) · ' + MPMM[0], 'Medium · 30 ft · ' + MPMM[1]],
    traits: [
      darkvision(60),
      T(['Resistência Mágica', 'Magic Resistance'], ['Vantagem em salvaguardas contra magias.', 'Advantage on saves against spells.']),
      T(['Resiliência a Veneno', 'Poison Resilience'], ['Vantagem em salvaguardas contra envenenado e resistência a dano de veneno.', 'Advantage on saves against being poisoned and resistance to poison damage.']),
      T(['Conjuração Serpentina', 'Serpentine Spellcasting'], ['Truque Rajada de Veneno; Amizade com Animais ilimitada (só cobras). Nível 3: Sugestão 1×/descanso longo. INT, SAB ou CAR.', 'Poison spray cantrip; unlimited animal friendship (snakes only). 3rd: suggestion once per long rest. INT, WIS or CHA.']),
    ],
  },
}

/** Racial traits for the sheet's race (any language / spelling), or null for custom races. */
export function racialTraitsFor(race: string, lang?: 'pt' | 'en'): RacialTraitsView | null {
  const key = raceKey(race)
  const def = key ? RACES[key] : undefined
  if (!def) return null
  const text = (pair: readonly [string, string]) =>
    lang === 'pt' ? pair[0] : lang === 'en' ? pair[1] : pick(pair[0], pair[1])
  return {
    info: text(def.info),
    traits: def.traits.map((trait) => ({
      name: text(trait.name),
      text: text(trait.text),
    })),
  }
}

/** Race names that have a trait list (used for checks and tests). */
export const RACES_WITH_TRAITS = Object.keys(RACES)
