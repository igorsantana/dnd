import type { CharacterClass, SubclassId } from '../data/profiles'
import type { Character, ClassFeatures } from '../types/character'
import { useState } from 'react'
import { featureOptionText, type ClassFeatureDef } from '../data/class-features'
import { isCasterClass } from '../lib/classes'
import {
  bardicInspirationDie,
  bardicInspirationUses,
  classLevelForFeatures,
  effectiveMaxChoices,
  getAttacksPerTurn,
  martialArtsDie,
  monkKiPoints,
  monkUnarmoredMovementBonus,
  parseLevel,
  resolveFeatures,
  resolveWarlockFeatures,
  sneakAttackDice,
  songOfRestDie,
} from '../lib/class-features'
import { proficiencyBonusForLevel } from '../data/spell-slots'
import { i18n, pick } from '../i18n'
import { SpellPicker } from './SpellPicker'
import { ChoicePicker } from './ChoicePicker'
import { Field, TextArea, CheckboxField, EditableValue, StatDisplay, CompactSheetItem } from './ui'

interface ClassSectionsSharedProps {
  characterClass: CharacterClass
  subclassId?: SubclassId
  character: Character
  warlockLevel?: number
  /** Patron for a warlock multiclass dip (Geraldo) */
  warlockSubclassId?: SubclassId
  onUpdateSpells: (spells: Character['spells']) => void
  onUpdateSpellSlots: (slots: Character['spellSlots']) => void
  onUpdateClassFeatures: (features: ClassFeatures) => void
  onUpdateSpellcasting: (
    field: 'spellAttackBonus' | 'spellSaveDC',
    value: string,
  ) => void
}

function featureLabel(feature: ClassFeatureDef): string {
  const labels = i18n.features as Record<string, string>
  return labels[feature.labelKey] ?? feature.labelKey
}

function featureDetail(feature: ClassFeatureDef): string | undefined {
  if (!feature.detailKey) return undefined
  const labels = i18n.features as Record<string, string>
  return labels[feature.detailKey]
}

export function SpellcastingSections({
  characterClass,
  character,
  warlockLevel = 0,
  onUpdateSpells,
  onUpdateSpellSlots,
  onUpdateSpellcasting,
}: Pick<
  ClassSectionsSharedProps,
  | 'characterClass'
  | 'character'
  | 'warlockLevel'
  | 'onUpdateSpells'
  | 'onUpdateSpellSlots'
  | 'onUpdateSpellcasting'
>) {
  const t = i18n.classes
  if (!isCasterClass(characterClass)) return null

  const includeWarlock = warlockLevel > 0
  const cantrips = character.spells.filter((s) => s.isCantrip)
  const leveledSpells = character.spells.filter((s) => !s.isCantrip)

  function updateSlotTotal(level: string, value: string) {
    onUpdateSpellSlots({
      ...character.spellSlots,
      [level]: {
        ...character.spellSlots[level],
        total: value,
        used: character.spellSlots[level]?.used ?? '0',
      },
    })
  }

  const slotEntries = Object.entries(character.spellSlots).sort(
    ([a], [b]) => Number(a) - Number(b),
  )

  return (
    <div className="dnd5e-spellcasting-wrap">
      {/* Side-by-side Conjuração + Espaços de Magia Row */}
      <div className="dnd5e-spell-header-grid">
        <div className="dnd5e-subpanel">
          <div className="sheet-bento-subhead">
            <h3 className="dnd5e-section-header text-sunshine-color">✨ {t.spellcasting}</h3>
          </div>
          <div className="dnd5e-spell-dc-row">
            <EditableValue
              label={i18n.ui.spellAttackShort}
              value={character.spellAttackBonus}
              onChange={(value) => onUpdateSpellcasting('spellAttackBonus', value)}
              placeholder="+7"
            />
            <EditableValue
              label={i18n.ui.spellDcShort}
              value={character.spellSaveDC}
              onChange={(value) => onUpdateSpellcasting('spellSaveDC', value)}
              placeholder="15"
              type="number"
            />
          </div>
        </div>

        <div className="dnd5e-subpanel">
          <div className="sheet-bento-subhead">
            <h3 className="dnd5e-section-header text-sunshine-color">🔮 {t.spellSlots}</h3>
          </div>
          <div className="dnd5e-slots-inline-grid">
            {slotEntries.map(([level, slot]) => (
              <div key={level} className="dnd5e-slot-mini">
                <EditableValue
                  label={i18n.ui.slotLevelLabel(level)}
                  value={slot.total}
                  onChange={(v) => updateSlotTotal(level, v)}
                  type="number"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-side Truques + Magias Conhecidas/Preparadas */}
      <div className="dnd5e-spell-lists-grid">
        {cantrips.length > 0 || characterClass !== 'ranger' ? (
          <div className="dnd5e-subpanel">
            <div className="sheet-bento-subhead">
              <h3 className="dnd5e-section-header text-phantom-color">
                ⚡ {t.cantrips} ({cantrips.length})
              </h3>
            </div>
            <SpellPicker
              characterClass={characterClass}
              includeWarlock={includeWarlock}
              selected={cantrips}
              cantripsOnly
              showPrepared={false}
              onChange={(next) => onUpdateSpells([...next, ...leveledSpells])}
            />
          </div>
        ) : null}

        <div className="dnd5e-subpanel">
          <div className="sheet-bento-subhead">
            <h3 className="dnd5e-section-header text-ocean-color">
              📖 {characterClass === 'wizard' ? t.preparedSpells : t.knownSpells} ({leveledSpells.length})
            </h3>
          </div>
          <SpellPicker
            characterClass={characterClass}
            includeWarlock={includeWarlock}
            selected={leveledSpells}
            cantripsOnly={false}
            showPrepared={characterClass === 'wizard'}
            onChange={(next) => onUpdateSpells([...cantrips, ...next])}
          />
        </div>
      </div>
    </div>
  )
}

export function ClassFeatureSection({
  characterClass,
  subclassId,
  character,
  warlockLevel = 0,
  warlockSubclassId,
  placement = 'main',
  onUpdateClassFeatures,
}: Pick<
  ClassSectionsSharedProps,
  | 'characterClass'
  | 'subclassId'
  | 'character'
  | 'warlockLevel'
  | 'warlockSubclassId'
  | 'onUpdateClassFeatures'
> & {
  placement?: 'left' | 'main'
}) {
  const t = i18n.classes
  const [editingId, setEditingId] = useState<string | null>(null)
  const classLevel = classLevelForFeatures(character, characterClass)
  const allFeatures = resolveFeatures(characterClass, subclassId, classLevel)
  // Auto-calculated resources (the read-only value boxes) live in the left column; everything else is a one-liner.
  const isStat = (f: ClassFeatureDef) => computedStat(f) !== null
  const features = allFeatures.filter((f) => (placement === 'left' ? isStat(f) : !isStat(f)))
  const warlockFeatures =
    placement === 'main' && warlockLevel > 0 && characterClass !== 'warlock'
      ? resolveWarlockFeatures(warlockLevel, warlockSubclassId)
      : []
  const attacksPerTurn = getAttacksPerTurn(characterClass, classLevel, subclassId)
  const showAttacksPerTurn =
    placement === 'left' &&
    (characterClass === 'fighter' ||
      characterClass === 'ranger' ||
      characterClass === 'monk' ||
      (characterClass === 'bard' && subclassId === 'valor'))
  const choices = character.classFeatures.choices ?? {}
  const toggleEditing = (id: string) => setEditingId((cur) => (cur === id ? null : id))

  function updateFeature(key: keyof ClassFeatures, value: string | boolean) {
    onUpdateClassFeatures({ ...character.classFeatures, [key]: value })
  }

  function updateChoices(choiceKey: string, next: string[]) {
    const updatedChoices = { ...choices, [choiceKey]: next }
    const patch: ClassFeatures = {
      ...character.classFeatures,
      choices: updatedChoices,
    }
    if (choiceKey === 'fightingStyle') {
      patch.fightingStyle = next[0] ?? ''
    }
    if (choiceKey === 'favoredEnemy') {
      const races = character.classFeatures.favoredEnemyRaces ?? ''
      patch.favoredEnemy = [...next, races ? `Humanoides (${races})` : '']
        .filter(Boolean)
        .join(', ')
    }
    if (choiceKey === 'favoredTerrain') {
      patch.favoredTerrain = next.join(', ')
    }
    onUpdateClassFeatures(patch)
  }

  function updateFavoredEnemyRaces(text: string) {
    const next = choices.favoredEnemy ?? []
    const patch: ClassFeatures = {
      ...character.classFeatures,
      favoredEnemyRaces: text,
    }
    patch.favoredEnemy = [...next, text ? `Humanoides (${text})` : '']
      .filter(Boolean)
      .join(', ')
    onUpdateClassFeatures(patch)
  }

  function computedStat(feature: ClassFeatureDef): string | null {
    switch (feature.id) {
      case 'bardicInspiration':
        return `${bardicInspirationUses(character.abilities.charisma)}× ${bardicInspirationDie(classLevel)}`
      case 'songOfRest':
        return songOfRestDie(classLevel)
      case 'jackOfAllTrades': {
        const prof = Number.parseInt(
          proficiencyBonusForLevel(parseLevel(character.level)).replace('+', ''),
          10,
        )
        return `+${Math.floor(prof / 2)}`
      }
      case 'tough':
        return `+${classLevel * 2} ${i18n.ui.hpShort}`
      case 'sneakAttack':
        return sneakAttackDice(classLevel)
      case 'martialArts':
        return martialArtsDie(classLevel)
      case 'kiPoints':
        return `${monkKiPoints(classLevel)} pts`
      case 'unarmoredMovement':
        return monkUnarmoredMovementBonus(classLevel)
      case 'wholenessOfBody':
        return `${classLevel * 3} ${i18n.ui.hpShort}`
      default:
        return null
    }
  }

  function setStatOverride(id: string, next: string | null) {
    const overrides = { ...(character.classFeatures.statOverrides ?? {}) }
    if (next === null) delete overrides[id]
    else overrides[id] = next
    onUpdateClassFeatures({ ...character.classFeatures, statOverrides: overrides })
  }

  function renderStat(id: string, label: string, computed: string, detail?: string) {
    const override = character.classFeatures.statOverrides?.[id]?.trim()
    return (
      <div key={id} className="feature-block feature-block--stat">
        <StatDisplay
          label={label}
          value={override || computed}
          computed={computed}
          overridden={Boolean(override)}
          detail={detail}
          onOverride={(next) => setStatOverride(id, next)}
        />
      </div>
    )
  }

  function choiceSummary(feature: ClassFeatureDef): string {
    const picked = (choices[feature.choiceKey ?? ''] ?? []).map((id) => {
      const option = feature.options?.find((o) => o.id === id)
      return option ? featureOptionText(option) : id
    })
    if (feature.choiceKey === 'favoredEnemy') {
      const races = (character.classFeatures.favoredEnemyRaces ?? '').trim()
      if (races) picked.push(`${pick('Humanoides', 'Humanoids')} (${races})`)
    }
    return picked.join(', ')
  }

  function renderStatFeature(feature: ClassFeatureDef) {
    const computed = computedStat(feature)
    if (computed === null) return null
    return renderStat(feature.id, featureLabel(feature), computed, featureDetail(feature))
  }

  function renderRow(feature: ClassFeatureDef) {
    const detail = featureDetail(feature)
    if (feature.kind === 'info') {
      if (feature.id === 'ritualCasting') return null
      return <CompactSheetItem key={feature.id} title={featureLabel(feature)} detail={detail} />
    }

    if (feature.kind === 'value') {
      const key = feature.valueKey
      if (!key || key === 'choices' || key === 'ritualCasting') return null
      const value = String(character.classFeatures[key] ?? '')
      return (
        <div key={feature.id} className="feature-row">
          <CompactSheetItem
            title={featureLabel(feature)}
            meta={value.trim() || undefined}
            detail={detail}
            onEdit={() => toggleEditing(feature.id)}
          />
          {editingId === feature.id && (
            <div className="feature-block feature-block--wide feature-row-editor">
              <Field
                label={featureLabel(feature)}
                value={value}
                onChange={(v) => updateFeature(key, v)}
                placeholder={detail}
              />
            </div>
          )}
        </div>
      )
    }

    if (feature.kind === 'choice') {
      if (!feature.choiceKey || !feature.options || !feature.maxChoices) return null
      const isFavoredEnemy = feature.choiceKey === 'favoredEnemy'
      return (
        <div key={feature.id} className="feature-row">
          <CompactSheetItem
            title={featureLabel(feature)}
            meta={choiceSummary(feature) || undefined}
            detail={detail}
            onEdit={() => toggleEditing(feature.id)}
          />
          {editingId === feature.id && (
            <div className="feature-block feature-block--wide feature-row-editor">
              <ChoicePicker
                label={featureLabel(feature)}
                options={feature.options}
                selected={choices[feature.choiceKey] ?? []}
                maxChoices={effectiveMaxChoices(feature, classLevel)}
                onChange={(next) => updateChoices(feature.choiceKey!, next)}
                customTextOptionId={isFavoredEnemy ? 'humanoids' : undefined}
                customText={isFavoredEnemy ? (character.classFeatures.favoredEnemyRaces ?? '') : ''}
                onCustomText={isFavoredEnemy ? updateFavoredEnemyRaces : undefined}
              />
            </div>
          )}
        </div>
      )
    }

    return null
  }

  if (
    !showAttacksPerTurn &&
    features.length === 0 &&
    warlockFeatures.length === 0 &&
    (placement === 'left' || characterClass !== 'wizard')
  ) {
    return null
  }

  if (placement === 'left') {
    return (
      <div className="dnd5e-subpanel dnd5e-left-features">
        <div className="sheet-bento-subhead">
          <h3 className="dnd5e-section-header text-sunshine-color">⚡ {i18n.ui.featuresHeader}</h3>
        </div>
        <div className="dnd5e-left-features-grid">
          {features.map((feature) => renderStatFeature(feature))}
          {showAttacksPerTurn && renderStat('attacksPerTurn', t.attacksPerTurn, String(attacksPerTurn))}
        </div>
      </div>
    )
  }

  return (
    <div className="dnd5e-subpanel dnd5e-features-section">
      <div className="sheet-bento-subhead">
        <h3 className="dnd5e-section-header text-phantom-color">📜 {t.classFeatures}</h3>
      </div>

      <div className="bag-v2-list">
        {features.map((feature) => renderRow(feature))}
        {warlockFeatures.map((feature) => (
          <CompactSheetItem
            key={feature.id}
            title={featureLabel(feature)}
            detail={featureDetail(feature)}
          />
        ))}
      </div>

      {characterClass === 'wizard' && (
        <div className="feature-block field-grid field-grid-2">
          <CheckboxField
            label={t.ritualCasting}
            checked={character.classFeatures.ritualCasting ?? false}
            onChange={(v) => updateFeature('ritualCasting', v)}
          />
          <TextArea
            label={t.spellbookNotes}
            value={character.classFeatures.spellbookNotes ?? ''}
            onChange={(v) => updateFeature('spellbookNotes', v)}
            rows={2}
          />
        </div>
      )}

      {(characterClass === 'warlock' || warlockFeatures.length > 0) && (
        <div className="feature-block feature-block--wide">
          <div className="field-grid field-grid-2">
            <Field
              label={t.warlockPatron}
              value={character.classFeatures.warlockPatron ?? ''}
              onChange={(v) => updateFeature('warlockPatron', v)}
              placeholder={t.warlockPatronPlaceholder}
            />
            <Field
              label={t.pactMagicSlots}
              value={character.classFeatures.pactMagicSlots ?? ''}
              onChange={(v) => updateFeature('pactMagicSlots', v)}
              placeholder={t.pactMagicSlotsPlaceholder}
            />
          </div>
          <TextArea
            label={t.warlockNotes}
            value={character.classFeatures.warlockNotes ?? ''}
            onChange={(v) => updateFeature('warlockNotes', v)}
            rows={2}
            placeholder={characterClass === 'warlock' ? i18n.ui.warlockFeaturesPlaceholder : t.warlockNotesPlaceholder}
          />
        </div>
      )}
    </div>
  )
}

/** @deprecated Prefer SpellcastingSections + ClassFeatureSection for layout control */
export function ClassSections(props: ClassSectionsSharedProps) {
  return (
    <>
      <SpellcastingSections {...props} />
      <ClassFeatureSection {...props} />
    </>
  )
}
