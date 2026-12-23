import type { ReactNode } from 'react'
import type { Character } from '../types/character'
import { profileClassLabel } from '../data/profiles'
import { alignmentLabel, backgroundLabel, raceLabel } from '../data/subclasses'
import { i18n, pick } from '../i18n'
import { abilityModifier } from '../lib/class-features'
import { isCasterClass } from '../lib/classes'
import { ABILITY_GROUPS, computeSaveBonus, computeSkillBonus, formatSigned } from '../lib/skills'
import {
  hpPercent,
  resolveSheetContext,
  subclassLabelFor,
  type SheetContext,
} from '../lib/admin-sheet'
import { profileToSnesColor } from '../lib/snes'
import { SnesAccentProvider } from '../contexts/SnesAccentContext'
import { ClassFeatureSection, SpellcastingSections } from './ClassSections'
import { CharacterSummary } from './CharacterSummary'
import { DiscreteScrollBox } from './ui'

const COIN_FIELDS: { key: keyof Character['currency']; label: string; labelEn: string; color: string }[] = [
  { key: 'copper', label: 'PC', labelEn: 'CP', color: '#d97706' },
  { key: 'silver', label: 'PP', labelEn: 'SP', color: '#94a3b8' },
  { key: 'electrum', label: 'PE', labelEn: 'EP', color: '#38bdf8' },
  { key: 'gold', label: 'PO', labelEn: 'GP', color: '#facc15' },
  { key: 'platinum', label: 'PL', labelEn: 'PP', color: '#e2e8f0' },
]

const noop = () => {}

function sectionProps(ctx: SheetContext) {
  return {
    characterClass: ctx.characterClass,
    subclassId: ctx.subclassId,
    warlockSubclassId: ctx.warlockSubclassId,
    character: ctx.character,
    warlockLevel: ctx.warlockLevel,
    onUpdateSpells: noop,
    onUpdateSpellSlots: noop,
    onUpdateClassFeatures: noop,
    onUpdateSpellcasting: noop,
  }
}

export function SheetIdentityPills({ ctx }: { ctx: SheetContext }) {
  const { character } = ctx
  const ui = i18n.ui
  const pills: [string, string][] = [
    [ui.classPill, profileClassLabel(ctx.profile)],
    [ui.subclassPill, subclassLabelFor(ctx)],
    [ui.racePill, raceLabel(character.race)],
    [ui.backgroundPill, backgroundLabel(character.background)],
    [ui.alignmentPill, alignmentLabel(character.alignment)],
  ]
  return (
    <div className="dnd5e-Identity-pills">
      {pills.map(([label, value]) => (
        <span key={label} className="dnd5e-inline-pill is-locked admin-sheet-pill">
          <span>{label}:</span>
          <strong>{value || '—'}</strong>
        </span>
      ))}
    </div>
  )
}

export function SheetVitalsStrip({ ctx }: { ctx: SheetContext }) {
  const { character } = ctx
  const pct = hpPercent(character)
  return (
    <div className="dnd5e-combat-strip-4 admin-sheet-vitals">
      <div className="dnd5e-shield-badge">
        <span className="dnd5e-badge-kicker">🛡️ {i18n.ui.acShort}</span>
        <span className="dnd5e-badge-big-input">{character.armorClass || '—'}</span>
      </div>
      <div className="dnd5e-shield-badge">
        <span className="dnd5e-badge-kicker">⚡ {i18n.ui.initShort}</span>
        <span className="dnd5e-badge-big-input">{character.initiative || '—'}</span>
      </div>
      <div className="dnd5e-shield-badge">
        <span className="dnd5e-badge-kicker">🥾 {i18n.ui.speedShort}</span>
        <span className="dnd5e-badge-big-input">{character.speed || '—'}</span>
      </div>
      <div className="dnd5e-hp-compact-badge">
        <div className="dnd5e-hp-banner-top">
          <span className="dnd5e-badge-kicker">❤️ {i18n.ui.hpShort}</span>
          <span className="admin-sheet-hp-text">
            {character.hpCurrent || '?'} / {character.hpMax || '?'}
          </span>
        </div>
        <div className="sheet-hp-bar-track" style={{ width: '100%' }}>
          <div className="sheet-hp-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}

export function SheetAbilitiesBlock({ ctx }: { ctx: SheetContext }) {
  const { character, characterClass, subclassId } = ctx
  return (
    <div className="dnd5e-grouped-abilities-list">
      {ABILITY_GROUPS.map(({ key, short, full, skills }) => {
        const mod = abilityModifier(character.abilities[key])
        const save = computeSaveBonus(character, characterClass, subclassId, key, short)
        return (
          <div key={key} className="dnd5e-grouped-ability-card">
            <div className="dnd5e-grouped-left">
              <span className="dnd5e-stat-name" title={full}>
                {short}
              </span>
              <span className="dnd5e-stat-big-mod">{formatSigned(mod)}</span>
              <span className="dnd5e-stat-oval-score admin-sheet-score">
                {character.abilities[key] || '—'}
              </span>
            </div>
            <div className="dnd5e-grouped-skills">
              <span
                className={`dnd5e-skill-chip is-save${save.proficient ? ' is-proficient' : ''}`}
                title={i18n.ui.saveTitleShort(full)}
              >
                <span>{save.proficient ? '◆' : '◇'} {i18n.ui.saveWord}</span>
                <strong>{formatSigned(save.total)}</strong>
              </span>
              {skills.map((skill) => {
                const info = computeSkillBonus(character, characterClass, subclassId, skill.id)
                const marker =
                  info.level === 2 ? '★' : info.level === 1 ? '●' : info.passiveBonus > 0 ? '◐' : '○'
                const stateClass =
                  info.level === 2
                    ? ' is-expertise'
                    : info.level === 1
                      ? ' is-proficient'
                      : info.passiveBonus > 0
                        ? ' is-half-prof'
                        : ''
                return (
                  <span key={skill.id} className={`dnd5e-skill-chip${stateClass}`}>
                    <span>
                      {marker} {skill.label}
                    </span>
                    <strong>{formatSigned(info.total)}</strong>
                  </span>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function SheetLeftFeatures({ ctx }: { ctx: SheetContext }) {
  return <ClassFeatureSection {...sectionProps(ctx)} placement="left" />
}

export function SheetAttacksBlock({ ctx }: { ctx: SheetContext }) {
  const attacks = ctx.character.attacks.filter((a) => a.name.trim())
  return (
    <div className="dnd5e-subpanel">
      <div className="sheet-bento-subhead">
        <h3 className="text-plumber-color bag-b-col-title">⚔️ {i18n.sheet.attacks}</h3>
      </div>
      <div className="bag-v2-list">
        {attacks.map((attack) => (
          <div key={attack.id} className="bag-v2-item dnd5e-attack-row">
            <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">{attack.bonus || '+0'}</span>
            <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <span className="bag-v2-item-name">{attack.name}</span>
              <span className="bag-v2-item-note">
                {[attack.damage, attack.damageType, attack.notes].filter(Boolean).join(' · ')}
              </span>
            </div>
          </div>
        ))}
        {attacks.length === 0 && <p className="text-galaxy-color bag-empty">{i18n.ui.noAttacks}</p>}
      </div>
    </div>
  )
}

export function SheetMagicBlock({ ctx }: { ctx: SheetContext }) {
  const props = sectionProps(ctx)
  return (
    <>
      {isCasterClass(ctx.characterClass) && <SpellcastingSections {...props} />}
      <ClassFeatureSection {...props} />
    </>
  )
}

export function SheetGearBlock({ ctx }: { ctx: SheetContext }) {
  const { character } = ctx
  const magicItems = character.magicItems.filter((i) => i.name.trim())
  const inventory = character.inventory.filter((i) => i.name.trim())
  return (
    <>
      <div className="dnd5e-coin-purse">
        {COIN_FIELDS.map((coin) => (
          <div key={coin.key} className="dnd5e-coin-box" style={{ borderColor: coin.color }}>
            <span className="dnd5e-coin-tag" style={{ color: coin.color }}>
              {pick(coin.label, coin.labelEn)}
            </span>
            <span className="dnd5e-coin-input">{character.currency[coin.key] || '0'}</span>
          </div>
        ))}
      </div>

      <div className="dnd5e-right-box">
        <div className="sheet-bento-subhead">
          <h3 className="text-phantom-color bag-b-col-title">✨ {i18n.ui.magicItemsHeader} ({magicItems.length})</h3>
        </div>
        <div className="bag-v2-list">
          {magicItems.map((item) => (
            <div key={item.id} className="bag-v2-item bag-v2-item--magic">
              <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span className="bag-v2-item-name">{item.name}</span>
                <span className="bag-v2-item-note">
                  {[
                    item.attuned ? i18n.sheet.fields.attuned : null,
                    item.equipped ? i18n.sheet.fields.equipped : null,
                    item.personal ? i18n.sheet.fields.personal : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || item.description}
                </span>
              </div>
            </div>
          ))}
          {magicItems.length === 0 && <p className="text-galaxy-color bag-empty">{i18n.ui.noMagicItems}</p>}
        </div>
      </div>

      <div className="dnd5e-right-box">
        <div className="sheet-bento-subhead">
          <h3 className="text-ocean-color bag-b-col-title">🎒 {i18n.ui.inventoryHeader} ({inventory.length})</h3>
        </div>
        <div className="bag-v2-list">
          {inventory.map((item) => (
            <div key={item.id} className="bag-v2-item">
              <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span className="bag-v2-item-name">{item.name}</span>
                <span className="bag-v2-item-note">
                  {[item.quantity && `×${item.quantity}`, item.notes, item.personal ? i18n.sheet.fields.personal : null]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
            </div>
          ))}
          {inventory.length === 0 && <p className="text-galaxy-color bag-empty">{i18n.ui.emptyBackpack}</p>}
        </div>
      </div>

      {character.notes.trim() && (
        <div className="dnd5e-right-box">
          <div className="sheet-bento-subhead">
            <h3 className="text-galaxy-color bag-b-col-title">📝 {i18n.ui.notesHeader}</h3>
          </div>
          <p className="admin-sheet-notes">{character.notes}</p>
        </div>
      )}
    </>
  )
}

/** Read-only wrapper: real sheet styling + disabled controls inside reused class sections. */
export function SheetFrame({
  ctx,
  className,
  children,
}: {
  ctx: SheetContext | null
  className?: string
  children: ReactNode
}) {
  const content = (
    <div className={`sheet-page--C admin-sheet-frame ${className ?? ''}`}>
      <fieldset disabled className="sheet-fieldset-reset">
        {children}
      </fieldset>
    </div>
  )
  if (!ctx) return content
  return <SnesAccentProvider color={profileToSnesColor(ctx.profile.id)}>{content}</SnesAccentProvider>
}

/** The player's 3-column bento sheet, read-only. Falls back to the summary for unknown characters. */
export function AdminFullSheet({
  character,
  stacked = false,
}: {
  character: Character
  stacked?: boolean
}) {
  const ctx = resolveSheetContext(character)
  if (!ctx) return <CharacterSummary character={character} />

  return (
    <SheetFrame ctx={ctx} className={stacked ? 'admin-sheet-frame--stacked' : ''}>
      <div className="sheet-bento-grid-a sheet-bento-grid-c admin-sheet-grid">
        <section className="bag-b-col bag-b-col--boi">
          <div className="bag-b-col-head">
            <h2 className="text-sunshine-color bag-b-col-title">🎲 {i18n.ui.abilitiesAndSkills}</h2>
          </div>
          <DiscreteScrollBox variant="boi">
            <div className="sheet-v2-stack sheet-v2-stack--fill">
              <SheetAbilitiesBlock ctx={ctx} />
              <SheetLeftFeatures ctx={ctx} />
            </div>
          </DiscreteScrollBox>
        </section>

        <section className="bag-b-col bag-b-col--magic">
          <SheetVitalsStrip ctx={ctx} />
          <DiscreteScrollBox variant="magic">
            <div className="sheet-v2-stack sheet-v2-stack--fill">
              <SheetAttacksBlock ctx={ctx} />
              <SheetMagicBlock ctx={ctx} />
            </div>
          </DiscreteScrollBox>
        </section>

        <section className="bag-b-col bag-b-col--common">
          <div className="bag-b-col-head">
            <h2 className="text-ocean-color bag-b-col-title">🎒 {i18n.ui.treasureHeader}</h2>
          </div>
          <DiscreteScrollBox variant="common">
            <div className="sheet-v2-stack sheet-v2-stack--fill">
              <SheetGearBlock ctx={ctx} />
            </div>
          </DiscreteScrollBox>
        </section>
      </div>
    </SheetFrame>
  )
}
