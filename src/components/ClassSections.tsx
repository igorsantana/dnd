import type { CharacterClass, SubclassId } from '../data/profiles'
import type { Character, ClassFeatures } from '../types/character'
import type { ClassFeatureDef } from '../data/class-features'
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
import { pt } from '../i18n/pt'
import { SpellPicker } from './SpellPicker'
import { ChoicePicker } from './ChoicePicker'
import { Field, TextArea, CheckboxField, EditableValue, StatDisplay } from './ui'

interface ClassSectionsSharedProps {
  characterClass: CharacterClass
  subclassId?: SubclassId
  character: Character
  warlockLevel?: number
  onUpdateSpells: (spells: Character['spells']) => void
  onUpdateSpellSlots: (slots: Character['spellSlots']) => void
  onUpdateClassFeatures: (features: ClassFeatures) => void
  onUpdateSpellcasting: (
    field: 'spellAttackBonus' | 'spellSaveDC',
    value: string,
  ) => void
}

/** Features moved to the Left Column (under Atributos & Perícias) across all classes */
const LEFT_COLUMN_FEATURE_IDS = new Set<string>([
  // Bard (Geraldo)
  'bardicInspiration',
  'jackOfAllTrades',
  'songOfRest',
  // Fighter (Sebastião & Kaneh)
  'fightingStyleFighter',
  'battleMasterManeuvers',
  'samuraiBonus',
  // Ranger (Wellby)
  'fightingStyleRanger',
  'favoredEnemy',
  'naturalExplorer',
  // Wizard (Yohann)
  'arcaneRecovery',
  // Monk (Akebono & Chucro)
  'martialArts',
  'unarmoredMovement',
  // Rogue (Personagem do Leozin)
  'sneakAttack',
  // Warlock (Tripp)
  'awakenedMind',
  'entropicWard',
])

function featureLabel(feature: ClassFeatureDef): string {
  const labels = pt.features as Record<string, string>
  return labels[feature.labelKey] ?? feature.labelKey
}

function featureDetail(feature: ClassFeatureDef): string | undefined {
  if (!feature.detailKey) return undefined
  const labels = pt.features as Record<string, string>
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
  const t = pt.classes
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
              label="ATQ MÁGICO"
              value={character.spellAttackBonus}
              onChange={(value) => onUpdateSpellcasting('spellAttackBonus', value)}
              placeholder="+7"
            />
            <EditableValue
              label="CD MAGIA"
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
                  label={`${level}º NV`}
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
  placement = 'main',
  onUpdateClassFeatures,
}: Pick<
  ClassSectionsSharedProps,
  | 'characterClass'
  | 'subclassId'
  | 'character'
  | 'warlockLevel'
  | 'onUpdateClassFeatures'
> & {
  placement?: 'left' | 'main'
}) {
  const t = pt.classes
  const classLevel = classLevelForFeatures(character, characterClass)
  const allFeatures = resolveFeatures(characterClass, subclassId, classLevel)
  const filteredFeatures = allFeatures.filter((f) =>
    placement === 'left'
      ? LEFT_COLUMN_FEATURE_IDS.has(f.id)
      : !LEFT_COLUMN_FEATURE_IDS.has(f.id),
  )
  // Keep Monk's Ki & Integridade Corporal paired at the top so they sit side-by-side in the 2-column grid
  const PRIORITY_MAIN_IDS: Record<string, number> = {
    kiPoints: 1,
    wholenessOfBody: 2,
    rogueExpertise: 1,
  }
  const features =
    placement === 'main'
      ? [...filteredFeatures].sort(
          (a, b) => (PRIORITY_MAIN_IDS[a.id] ?? 99) - (PRIORITY_MAIN_IDS[b.id] ?? 99),
        )
      : filteredFeatures
  const warlockFeatures =
    placement === 'main' && warlockLevel > 0 ? resolveWarlockFeatures(warlockLevel) : []
  const attacksPerTurn = getAttacksPerTurn(characterClass, classLevel)
  const showAttacksPerTurn =
    placement === 'main' &&
    (characterClass === 'fighter' || characterClass === 'ranger')
  const choices = character.classFeatures.choices ?? {}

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

  function renderFeature(feature: ClassFeatureDef) {
    if (feature.id === 'bardicInspiration') {
      const die = bardicInspirationDie(classLevel)
      const uses = bardicInspirationUses(character.abilities.charisma)
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={`${uses}× ${die}`}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'songOfRest') {
      const die = songOfRestDie(classLevel)
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={die}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'jackOfAllTrades') {
      const halfProf = Math.floor(
        Number.parseInt(proficiencyBonusForLevel(parseLevel(character.level)).replace('+', ''), 10) /
          2,
      )
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={`+${halfProf}`}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'tough') {
      const hpBonus = classLevel * 2
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={`+${hpBonus} PV`}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'sneakAttack') {
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={sneakAttackDice(classLevel)}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'martialArts') {
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={martialArtsDie(classLevel)}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'kiPoints') {
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={`${monkKiPoints(classLevel)} pts`}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'unarmoredMovement') {
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={monkUnarmoredMovementBonus(classLevel)}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.id === 'wholenessOfBody') {
      return (
        <div key={feature.id} className="feature-block feature-block--stat">
          <StatDisplay
            label={featureLabel(feature)}
            value={`${classLevel * 3} PV`}
            detail={featureDetail(feature)}
          />
        </div>
      )
    }

    if (feature.kind === 'value') {
      const key = feature.valueKey
      if (!key || key === 'choices' || key === 'ritualCasting') return null
      const value = String(character.classFeatures[key] ?? '')
      return (
        <div key={feature.id} className="feature-block feature-block--wide">
          <Field
            label={featureLabel(feature)}
            value={value}
            onChange={(v) => updateFeature(key, v)}
            placeholder={featureDetail(feature)}
          />
          {featureDetail(feature) && (
            <p className="text-galaxy-color feature-detail">{featureDetail(feature)}</p>
          )}
        </div>
      )
    }

    if (feature.kind === 'info') {
      if (feature.id === 'ritualCasting') return null
      return (
        <div key={feature.id} className="feature-block feature-block--info">
          <p className="sheet-label">{featureLabel(feature)}</p>
          {featureDetail(feature) && (
            <p className="text-galaxy-color feature-detail feature-detail-flush">
              {featureDetail(feature)}
            </p>
          )}
        </div>
      )
    }

    if (feature.kind === 'choice') {
      if (!feature.choiceKey || !feature.options || !feature.maxChoices) return null
      const isFavoredEnemy = feature.choiceKey === 'favoredEnemy'
      return (
        <div key={feature.id} className="feature-block feature-block--wide">
          <ChoicePicker
            label={featureLabel(feature)}
            options={feature.options}
            selected={choices[feature.choiceKey] ?? []}
            maxChoices={effectiveMaxChoices(feature, classLevel)}
            onChange={(next) => updateChoices(feature.choiceKey!, next)}
            customTextOptionId={isFavoredEnemy ? 'humanoids' : undefined}
            customText={
              isFavoredEnemy ? (character.classFeatures.favoredEnemyRaces ?? '') : ''
            }
            onCustomText={isFavoredEnemy ? updateFavoredEnemyRaces : undefined}
          />
          {featureDetail(feature) && (
            <p className="text-galaxy-color feature-detail">{featureDetail(feature)}</p>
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
          <h3 className="dnd5e-section-header text-sunshine-color">⚡ DONS & TÉCNICAS</h3>
        </div>
        <div className="dnd5e-left-features-grid">
          {features.map((feature) => renderFeature(feature))}
        </div>
      </div>
    )
  }

  return (
    <div className="dnd5e-subpanel dnd5e-features-section">
      <div className="sheet-bento-subhead">
        <h3 className="dnd5e-section-header text-phantom-color">📜 {t.classFeatures}</h3>
      </div>

      <div className="dnd5e-features-grid">
      {showAttacksPerTurn && (
        <div className="feature-block feature-block--stat">
          <StatDisplay label={t.attacksPerTurn} value={String(attacksPerTurn)} />
        </div>
      )}

      {features.map((feature) => renderFeature(feature))}

      {characterClass === 'monk' && (
        <div className="feature-block feature-block--stat">
          <StatDisplay label={t.attacksPerTurn} value={String(attacksPerTurn)} />
        </div>
      )}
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

      {characterClass === 'warlock' && (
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
            placeholder="Invocações Místicas, Dádiva do Pacto, recursos do Patrono..."
          />
        </div>
      )}

      {warlockFeatures.length > 0 && (
        <div className="feature-block warlock-feature feature-block--wide">
          <p className="sheet-label warlock-feature-title">{t.warlockFeatures}</p>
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
            placeholder={t.warlockNotesPlaceholder}
          />
        </div>
      )}

      {warlockFeatures.length > 0 && (
        <div className="dnd5e-features-grid">
          {warlockFeatures.map((feature) => (
            <div key={feature.id} className="feature-block warlock-feature feature-block--info">
              <p className="sheet-label warlock-feature-label">{featureLabel(feature)}</p>
              {featureDetail(feature) && (
                <p className="feature-detail feature-detail-flush warlock-feature-detail">
                  {featureDetail(feature)}
                </p>
              )}
            </div>
          ))}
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
