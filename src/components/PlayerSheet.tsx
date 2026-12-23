import { useEffect, useRef, useState } from 'react'
import type { Attack, Character, InventoryItem, MagicItem } from '../types/character'
import { createEmptyCharacter, createGuestCharacterPreset, mergeCharacterDefaults } from '../types/character'
import { getProfileById, profileClassLabel, type CharacterClass, type PlayerProfile } from '../data/profiles'
import {
  SUBCLASS_MIN_LEVEL,
  SUBCLASS_OPTIONS,
  alignmentOptions,
  backgroundLabel,
  backgroundOptions,
  effectiveSubclassId,
  normalizeAlignment,
  raceLabel,
  raceOptions,
  subclassOptionLabel,
} from '../data/subclasses'
import { classLevelForFeatures } from '../lib/class-features'
import {
  ABILITY_GROUPS,
  computeSaveBonus,
  computeSkillBonus,
  cycleSkillProficiency,
  formatSigned,
  syncSkillsWithClassFeatures,
  toggleSaveProficiency,
} from '../lib/skills'
import { cacheCharacter, loadAllCharacters, saveCharacter } from '../lib/storage'
import {
  fetchCharacterFromCloud,
  pickNewerCharacter,
  pushCharacterToCloud,
} from '../lib/remote-storage'
import { getSessionProfile, setSessionProfile, clearSessionProfile } from '../lib/auth'
import { isCasterClass } from '../lib/classes'
import { i18n, pick } from '../i18n'
import { ProfilePicker, type SharedPageId } from './ProfilePicker'
import { NotesPage } from './NotesPage'
import { BagPage } from './BagPage'
import { ClassFeatureSection, SpellcastingSections } from './ClassSections'
import { LevelUpNoticeModal } from './LevelUpNoticeModal'
import {
  Field,
  TextArea,
  CheckboxField,
  SheetRow,
  CompactSheetItem,
  DiscreteScrollBox,
  BackArrowIcon,
  SaveDiskIcon,
  PlusIcon,
  CheckIcon,
  TrashIcon,
  PillSelect,
  PillTypeahead,
} from './ui'
import { AvatarFrame } from './AvatarFrame'
import { SnesAccentProvider } from '../contexts/SnesAccentContext'
import { profileToSnesColor, snesTextClass } from '../lib/snes'
import { getActiveNoticeForProfile, getNoticeFromCharacter, dismissLevelUpNoticeForProfile } from '../lib/level-up-store'
import { PsychedelicWizard } from './PsychedelicWizard'

const COIN_FIELDS: { key: keyof Character['currency']; label: string; labelEn: string; color: string }[] = [
  { key: 'copper', label: 'PC', labelEn: 'CP', color: '#d97706' },
  { key: 'silver', label: 'PP', labelEn: 'SP', color: '#94a3b8' },
  { key: 'electrum', label: 'PE', labelEn: 'EP', color: '#38bdf8' },
  { key: 'gold', label: 'PO', labelEn: 'GP', color: '#facc15' },
  { key: 'platinum', label: 'PL', labelEn: 'PP', color: '#e2e8f0' },
]

function calcModifierNum(scoreStr: string): number {
  const n = Number.parseInt(scoreStr, 10)
  if (!Number.isFinite(n)) return 0
  return Math.floor((n - 10) / 2)
}

function createCharacterForProfile(profile: PlayerProfile): Character {
  const preset = createGuestCharacterPreset(profile.id)
  return mergeCharacterDefaults(
    {
      ...createEmptyCharacter(),
      profileId: profile.id,
      playerName: profile.playerName,
      name: profile.characterName,
      class: profile.classLabel,
      ...preset,
    },
    profile.characterClass,
    profile.classLabel,
    profile.subclassLabel,
    profile.subclassId,
  )
}

function findCharacterForProfile(characters: Character[], profileId: string): Character | undefined {
  const byId = characters.find((c) => c.profileId === profileId)
  if (byId) return byId

  const profile = getProfileById(profileId)
  if (!profile) return undefined

  return characters.find(
    (c) =>
      c.playerName.toLowerCase() === profile.playerName.toLowerCase() &&
      c.name.toLowerCase() === profile.characterName.toLowerCase(),
  )
}

function normalizeForProfile(profile: PlayerProfile, character: Character): Character {
  return mergeCharacterDefaults(
    { ...character, profileId: profile.id },
    profile.characterClass,
    profile.classLabel,
    profile.subclassLabel,
    profile.subclassId,
  )
}

function PixelHeartSvg({ lowHp }: { lowHp: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      className={`sheet-pixel-heart ${lowHp ? 'is-low-hp' : ''}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="4" height="2" fill="#ef4444" />
      <rect x="10" y="3" width="4" height="2" fill="#ef4444" />
      <rect x="1" y="5" width="14" height="4" fill="#dc2626" />
      <rect x="2" y="9" width="12" height="2" fill="#b91c1c" />
      <rect x="4" y="11" width="8" height="2" fill="#991b1b" />
      <rect x="6" y="13" width="4" height="2" fill="#7f1d1d" />
      <rect x="3" y="4" width="2" height="2" fill="#fca5a5" />
    </svg>
  )
}

export function PlayerSheet({ includeGuests = false }: { includeGuests?: boolean }) {
  const [profileId, setProfileId] = useState<string | null>(() => {
    const saved = getSessionProfile()
    if (!saved) return null
    const prof = getProfileById(saved)
    if (!prof || (prof.guestOnly && !includeGuests)) return null
    return saved
  })
  const [sharedPage, setSharedPage] = useState<SharedPageId | null>(null)
  const [character, setCharacter] = useState<Character>(createEmptyCharacter)
  const [ready, setReady] = useState(false)
  const [showSaveDance, setShowSaveDance] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const saveDanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [cloudHint, setCloudHint] = useState<string | null>(null)
  const [editingAttackId, setEditingAttackId] = useState<string | null>(null)
  const [editingMagicItemId, setEditingMagicItemId] = useState<string | null>(null)
  const [editingInventoryItemId, setEditingInventoryItemId] = useState<string | null>(null)
  const [levelUpNotice, setLevelUpNotice] = useState<ReturnType<typeof getActiveNoticeForProfile>>(null)
  const loadGeneration = useRef(0)

  const profile = profileId ? getProfileById(profileId) : undefined
  const t = i18n.sheet
  const cloudUnavailableText = import.meta.env.DEV
    ? i18n.admin.cloudLocal
    : i18n.admin.cloudOffline
  const snesColor = profile ? profileToSnesColor(profile.id) : 'galaxy'
  const warlockLevel = character.classLevels?.warlock ?? (profile?.id === 'antunes' ? 1 : 0)

  async function loadProfile(id: string) {
    const dataProfile = getProfileById(id)
    if (!dataProfile) return

    const generation = ++loadGeneration.current
    setLoadingProfile(true)
    setCloudHint(null)
    setSessionProfile(id)
    setProfileId(id)

    const local = findCharacterForProfile(loadAllCharacters(), id)
    const cloudResult = await fetchCharacterFromCloud(id)

    if (generation !== loadGeneration.current) return

    const cloud = cloudResult.character
      ? { ...cloudResult.character, profileId: id }
      : undefined
    const winner = pickNewerCharacter(local, cloud)

    const resolved = winner
      ? normalizeForProfile(dataProfile, winner)
      : createCharacterForProfile(dataProfile)

    if (winner) {
      cacheCharacter(resolved)
    }
    setCharacter(resolved)
    setLevelUpNotice(getNoticeFromCharacter(resolved) ?? getActiveNoticeForProfile(id))

    if (!cloudResult.available) {
      setCloudHint(cloudUnavailableText)
    } else {
      setCloudHint(null)
    }

    setLoadingProfile(false)
    setReady(true)
  }

  useEffect(() => {
    const savedId = getSessionProfile()
    const savedProf = savedId ? getProfileById(savedId) : undefined
    if (savedId && savedProf && (!savedProf.guestOnly || includeGuests)) {
      void loadProfile(savedId)
      return
    }
    if (savedId && savedProf?.guestOnly && !includeGuests) {
      clearSessionProfile()
    }
    setReady(true)
  }, [includeGuests])

  function selectProfile(id: string) {
    setSharedPage(null)
    void loadProfile(id)
  }

  function selectShared(page: SharedPageId) {
    setSharedPage(page)
  }

  function backToPicker() {
    loadGeneration.current += 1
    setSharedPage(null)
    setProfileId(null)
    setReady(true)
    setLoadingProfile(false)
    setLevelUpNotice(null)
    clearSessionProfile()
  }

  function update<K extends keyof Character>(key: K, value: Character[K]) {
    setCharacter((prev) => ({ ...prev, [key]: value }))
  }

  function updateAbility(key: keyof Character['abilities'], value: string) {
    setCharacter((prev) => ({
      ...prev,
      abilities: { ...prev.abilities, [key]: value },
    }))
  }

  function updateCurrency(key: keyof Character['currency'], value: string) {
    setCharacter((prev) => ({
      ...prev,
      currency: { ...prev.currency, [key]: value },
    }))
  }

  function addAttack() {
    const attack: Attack = {
      id: crypto.randomUUID(),
      name: '',
      bonus: '',
      damage: '',
      damageType: '',
      notes: '',
    }
    update('attacks', [...character.attacks, attack])
    setEditingAttackId(attack.id)
  }

  function updateAttack(id: string, patch: Partial<Attack>) {
    update(
      'attacks',
      character.attacks.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    )
  }

  function removeAttack(id: string) {
    update('attacks', character.attacks.filter((a) => a.id !== id))
    if (editingAttackId === id) setEditingAttackId(null)
  }

  function addMagicItem() {
    const item: MagicItem = {
      id: crypto.randomUUID(),
      name: '',
      description: '',
      attuned: false,
      equipped: false,
      personal: false,
    }
    update('magicItems', [...character.magicItems, item])
    setEditingMagicItemId(item.id)
  }

  function updateMagicItem(id: string, patch: Partial<MagicItem>) {
    update(
      'magicItems',
      character.magicItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    )
  }

  function removeMagicItem(id: string) {
    update('magicItems', character.magicItems.filter((m) => m.id !== id))
    if (editingMagicItemId === id) setEditingMagicItemId(null)
  }

  function addInventoryItem() {
    const item: InventoryItem = {
      id: crypto.randomUUID(),
      name: '',
      quantity: '1',
      notes: '',
      personal: false,
    }
    update('inventory', [...character.inventory, item])
    setEditingInventoryItemId(item.id)
  }

  function updateInventoryItem(id: string, patch: Partial<InventoryItem>) {
    update(
      'inventory',
      character.inventory.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    )
  }

  function removeInventoryItem(id: string) {
    update('inventory', character.inventory.filter((i) => i.id !== id))
    if (editingInventoryItemId === id) setEditingInventoryItemId(null)
  }

  async function handleSave() {
    if (includeGuests && profile && !profile.guestOnly) return
    if (!character.name.trim() || isSaving) return

    setIsSaving(true)
    setShowSaveDance(true)
    if (saveDanceTimerRef.current) clearTimeout(saveDanceTimerRef.current)

    const savedLocal = saveCharacter({
      ...character,
      profileId: profileId ?? character.profileId,
    })
    setCharacter(savedLocal)

    const savedCloud = await pushCharacterToCloud(savedLocal)
    if (savedCloud) {
      const synced = cacheCharacter(savedCloud)
      setCharacter(synced)
      setCloudHint(null)
    } else {
      setCloudHint(cloudUnavailableText)
    }

    setIsSaving(false)
    saveDanceTimerRef.current = setTimeout(() => setShowSaveDance(false), 1500)
  }

  if (sharedPage === 'notes') {
    return <NotesPage onBack={backToPicker} />
  }

  if (sharedPage === 'bag') {
    return <BagPage onBack={backToPicker} />
  }

  if (!ready && !profileId) return null

  if (!profileId || !profile) {
    return (
      <ProfilePicker
        includeGuests={includeGuests}
        onSelect={selectProfile}
        onSelectShared={selectShared}
      />
    )
  }

  if (loadingProfile) {
    return (
      <div className="app-shell min-h-screen flex items-center justify-center">
        <p className="text-galaxy-color">{i18n.admin.cloudLoading}</p>
      </div>
    )
  }

  const isCaster = isCasterClass(profile.characterClass)
  const isReadOnlyForGuest = includeGuests && !profile.guestOnly
  const isGuestOwnSheet = includeGuests && Boolean(profile.guestOnly)
  // Name: guests only. Subclass/race/background/alignment: guests, or players the DM unlocked.
  const canEditName = isGuestOwnSheet
  const canEditMechanics =
    !isReadOnlyForGuest && (isGuestOwnSheet || Boolean(character.mechanicsUnlocked))
  const lockedTitle = isReadOnlyForGuest ? t.lockedReadOnly : t.lockedByDm
  const hpCur = Number.parseInt(character.hpCurrent, 10) || 0
  const hpMax = Math.max(1, Number.parseInt(character.hpMax, 10) || 1)
  const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / hpMax) * 100)))
  const isLowHp = hpPct < 45

  const mainSubclassId = effectiveSubclassId(character, profile, profile.characterClass)
  const warlockSubclassId =
    warlockLevel > 0 && profile.characterClass !== 'warlock'
      ? effectiveSubclassId(character, profile, 'warlock')
      : undefined

  /** Subclass pickers: one per class, so Geraldo (Bardo 5 / Bruxo 1) gets college + patron. */
  const subclassPickers: { cls: CharacterClass; level: number; value: string }[] = [
    {
      cls: profile.characterClass,
      level: classLevelForFeatures(character, profile.characterClass),
      value: mainSubclassId ?? '',
    },
    ...(warlockLevel > 0 && profile.characterClass !== 'warlock'
      ? [{ cls: 'warlock' as const, level: warlockLevel, value: warlockSubclassId ?? '' }]
      : []),
  ]

  function changeSubclass(cls: CharacterClass, value: string) {
    if (!profile) return
    const id = SUBCLASS_OPTIONS[cls].find((o) => o.id === value)?.id ?? ''
    setCharacter((prev) => {
      const next: Character = {
        ...prev,
        subclassIds: { ...prev.subclassIds, [cls]: id },
      }
      if (cls === 'warlock') {
        next.classFeatures = {
          ...prev.classFeatures,
          warlockPatron: subclassOptionLabel('warlock', id),
        }
      }
      return normalizeForProfile(profile, next)
    })
  }

  const classSectionProps = {
    characterClass: profile.characterClass,
    subclassId: mainSubclassId,
    warlockSubclassId,
    character,
    warlockLevel,
    onUpdateSpells: (spells: Character['spells']) => update('spells', spells),
    onUpdateSpellSlots: (spellSlots: Character['spellSlots']) => update('spellSlots', spellSlots),
    onUpdateClassFeatures: (classFeatures: Character['classFeatures']) =>
      setCharacter((prev) => ({
        ...prev,
        classFeatures,
        skillProficiencies: syncSkillsWithClassFeatures(
          prev,
          classFeatures,
          profile.characterClass,
        ),
      })),
    onUpdateSpellcasting: (field: 'spellAttackBonus' | 'spellSaveDC', value: string) =>
      update(field, value),
  }

  return (
    <SnesAccentProvider color={snesColor}>
      <div
        className={`app-shell party-page bag-page bag-page--B sheet-page-v2 sheet-page--C ${
          isReadOnlyForGuest ? 'sheet-readonly' : ''
        }`}
      >
        <PsychedelicWizard mode="sheet" />

        {isSaving && <div className="save-dim" aria-hidden="true" />}
        {showSaveDance && (
          <div className="save-minotaur-pop" aria-hidden="true">
            <img src="/sprites/minotaur-dance.gif" alt="" className="save-minotaur-gif" />
          </div>
        )}
        {levelUpNotice && (
          <LevelUpNoticeModal
            characterName={levelUpNotice.characterName || profile.characterName}
            fromLevel={levelUpNotice.fromLevel}
            toLevel={levelUpNotice.toLevel}
            additions={levelUpNotice.additions}
            onContinue={() => setLevelUpNotice(null)}
            onDontShowAgain={() => {
              if (profileId) dismissLevelUpNoticeForProfile(profileId)
              const cleared = {
                ...character,
                profileId: profileId ?? character.profileId,
                levelUpNotice: null,
              }
              const savedLocal = saveCharacter(cleared)
              setCharacter(savedLocal)
              setLevelUpNotice(null)
              void pushCharacterToCloud(savedLocal)
            }}
          />
        )}

        {/* Official 5e Character Banner Header */}
        <header className="dnd5e-header-banner">
          <div className="dnd5e-header-identity">
            <AvatarFrame src={profile.image} alt={profile.characterName} size="sm" />
            <div className="dnd5e-title-stack">
              <div className="dnd5e-name-row">
                <h1 className={`snes-container-title bag-v2-title ${snesTextClass(snesColor)}`}>
                  {canEditName ? (
                    <input
                      type="text"
                      className="dnd5e-name-input"
                      value={character.name}
                      onChange={(e) => update('name', e.target.value)}
                      placeholder={profile.characterName}
                      size={Math.max(6, (character.name || profile.characterName).length)}
                      aria-label={t.fields.characterName}
                      title={t.fields.characterName}
                    />
                  ) : (
                    character.name || profile.characterName
                  )}
                </h1>
                <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">
                  {i18n.ui.levelShort} {character.level}
                </span>
                <span className="bag-v2-qty-badge">
                  {i18n.ui.profShort} {character.proficiencyBonus || '+3'}
                </span>
              </div>
              <div className="dnd5e-Identity-pills">
                <label className="dnd5e-inline-pill is-locked" title={t.lockedClass}>
                  <span>{i18n.ui.classPill}:</span>
                  <input type="text" value={profileClassLabel(profile)} readOnly />
                </label>
                <div
                  className={`dnd5e-inline-pill ${canEditMechanics ? '' : 'is-locked'}`}
                  title={canEditMechanics ? undefined : lockedTitle}
                >
                  <span>{i18n.ui.subclassPill}{canEditMechanics ? '' : ' 🔒'}:</span>
                  {subclassPickers.map(({ cls, level, value }, index) => {
                    const minLevel = SUBCLASS_MIN_LEVEL[cls]
                    const tooLow = level < minLevel
                    return (
                      <span key={cls} className="dnd5e-pill-multi">
                        {index > 0 && <span className="dnd5e-pill-sep">·</span>}
                        <PillSelect
                          value={value}
                          ariaLabel={i18n.ui.subclassAria(cls)}
                          disabled={!canEditMechanics || tooLow}
                          title={tooLow ? t.subclassAtLevel(minLevel) : undefined}
                          onChange={(next) => changeSubclass(cls, next)}
                          options={[
                            { value: '', label: '—' },
                            ...SUBCLASS_OPTIONS[cls].map((o) => ({ value: o.id, label: pick(o.label, o.labelEn) })),
                          ]}
                        />
                      </span>
                    )
                  })}
                </div>
                <label
                  className={`dnd5e-inline-pill ${canEditMechanics ? '' : 'is-locked'}`}
                  title={canEditMechanics ? undefined : lockedTitle}
                >
                  <span>{i18n.ui.racePill}{canEditMechanics ? '' : ' 🔒'}:</span>
                  <PillTypeahead
                    value={raceLabel(character.race)}
                    options={raceOptions()}
                    onChange={(v) => update('race', v)}
                    readOnly={!canEditMechanics}
                    placeholder="—"
                    ariaLabel={i18n.ui.raceAria}
                  />
                </label>
                <label
                  className={`dnd5e-inline-pill ${canEditMechanics ? '' : 'is-locked'}`}
                  title={canEditMechanics ? undefined : lockedTitle}
                >
                  <span>{i18n.ui.backgroundPill}{canEditMechanics ? '' : ' 🔒'}:</span>
                  <PillTypeahead
                    value={backgroundLabel(character.background)}
                    options={backgroundOptions()}
                    onChange={(v) => update('background', v)}
                    readOnly={!canEditMechanics}
                    placeholder="—"
                    ariaLabel={i18n.ui.backgroundAria}
                  />
                </label>
                <label
                  className={`dnd5e-inline-pill ${canEditMechanics ? '' : 'is-locked'}`}
                  title={canEditMechanics ? undefined : lockedTitle}
                >
                  <span>{i18n.ui.alignmentPill}{canEditMechanics ? '' : ' 🔒'}:</span>
                  <PillSelect
                    value={normalizeAlignment(character.alignment)}
                    ariaLabel={i18n.ui.alignmentAria}
                    disabled={!canEditMechanics}
                    onChange={(v) => update('alignment', v)}
                    options={[
                      { value: '', label: '—' },
                      ...alignmentOptions(),
                    ]}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="bag-header-actions">
            {cloudHint && <span className="text-plumber-color party-sync-status">{cloudHint}</span>}
            {!isReadOnlyForGuest && (
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={isSaving}
                className="bag-icon-btn bag-icon-btn--success"
                title={t.saveButton}
              >
                <SaveDiskIcon />
              </button>
            )}
            <button
              type="button"
              onClick={backToPicker}
              className="bag-icon-btn bag-icon-btn--danger"
              title={i18n.partyShared.back}
            >
              <BackArrowIcon />
            </button>
          </div>
        </header>

        <fieldset disabled={isReadOnlyForGuest} className="sheet-fieldset-reset sheet-bento-fieldset">
          <div className="sheet-bento-grid-a sheet-bento-grid-c">
            {/* ==============================================================
                LEFT COLUMN: 6 Ability Cards + Grouped Saves & Skills + Left Class Features
               ============================================================== */}
            <section className="bag-b-col bag-b-col--boi">
              <div className="bag-b-col-head">
                <h2 className="text-sunshine-color bag-b-col-title">
                  🎲 {i18n.ui.abilitiesAndSkills}
                </h2>
              </div>
              <DiscreteScrollBox variant="boi">
                <div className="sheet-v2-stack sheet-v2-stack--fill">
                  <div className="dnd5e-grouped-abilities-list">
                    {ABILITY_GROUPS.map(({ key, short, full, skills }) => {
                      const mod = calcModifierNum(character.abilities[key])
                      const save = computeSaveBonus(
                        character,
                        profile.characterClass,
                        mainSubclassId,
                        key,
                        short,
                      )
                      return (
                        <div key={key} className="dnd5e-grouped-ability-card">
                          <div className="dnd5e-grouped-left">
                            <span className="dnd5e-stat-name" title={full}>
                              {short}
                            </span>
                            <span className="dnd5e-stat-big-mod">{formatSigned(mod)}</span>
                            <input
                              type="number"
                              value={character.abilities[key]}
                              onChange={(e) => updateAbility(key, e.target.value)}
                              className="dnd5e-stat-oval-score"
                              aria-label={i18n.ui.abilityValueAria(full)}
                            />
                          </div>
                          <div className="dnd5e-grouped-skills">
                            <button
                              type="button"
                              onClick={() =>
                                setCharacter((prev) =>
                                  toggleSaveProficiency(
                                    prev,
                                    profile.characterClass,
                                    mainSubclassId,
                                    key,
                                  ),
                                )
                              }
                              className={`dnd5e-skill-chip is-save${save.proficient ? ' is-proficient' : ''}`}
                              title={i18n.ui.saveTitle(full, save.tooltip)}
                              aria-pressed={save.proficient}
                            >
                              <span>{save.proficient ? '◆' : '◇'} {i18n.ui.saveWord}</span>
                              <strong>{formatSigned(save.total)}</strong>
                            </button>
                            {skills.map((skill) => {
                              const info = computeSkillBonus(
                                character,
                                profile.characterClass,
                                mainSubclassId,
                                skill.id,
                              )
                              const marker =
                                info.level === 2
                                  ? '★'
                                  : info.level === 1
                                    ? '●'
                                    : info.passiveBonus > 0
                                      ? '◐'
                                      : '○'
                              const stateClass =
                                info.level === 2
                                  ? ' is-expertise'
                                  : info.level === 1
                                    ? ' is-proficient'
                                    : info.passiveBonus > 0
                                      ? ' is-half-prof'
                                      : ''
                              return (
                                <button
                                  key={skill.id}
                                  type="button"
                                  onClick={() =>
                                    setCharacter((prev) =>
                                      cycleSkillProficiency(
                                        prev,
                                        profile.characterClass,
                                        mainSubclassId,
                                        skill.id,
                                      ),
                                    )
                                  }
                                  className={`dnd5e-skill-chip${stateClass}`}
                                  title={info.tooltip}
                                >
                                  <span>
                                    {marker} {skill.label}
                                  </span>
                                  <strong>{formatSigned(info.total)}</strong>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Left-Column Class Features (Inspiração Bárdica, Versatilidade, Canção de Descanso / Estilo de Luta, Manobras) */}
                  <ClassFeatureSection {...classSectionProps} placement="left" />
                </div>
              </DiscreteScrollBox>
            </section>

            {/* ==============================================================
                CENTER COLUMN: Compact Vitals + Attacks + Side-by-Side Conjuração
               ============================================================== */}
            <section className="bag-b-col bag-b-col--magic">
              {/* Compact 4-up Combat Vitals Strip (CA, Iniciativa, Desloc., PV) */}
              <div className="dnd5e-combat-strip-4">
                <label className="dnd5e-shield-badge">
                  <span className="dnd5e-badge-kicker">🛡️ {i18n.ui.acShort}</span>
                  <input
                    type="number"
                    value={character.armorClass}
                    onChange={(e) => update('armorClass', e.target.value)}
                    className="dnd5e-badge-big-input"
                  />
                </label>
                <label className="dnd5e-shield-badge">
                  <span className="dnd5e-badge-kicker">⚡ {i18n.ui.initShort}</span>
                  <input
                    type="text"
                    value={character.initiative}
                    onChange={(e) => update('initiative', e.target.value)}
                    className="dnd5e-badge-big-input"
                  />
                </label>
                <label className="dnd5e-shield-badge">
                  <span className="dnd5e-badge-kicker">🥾 {i18n.ui.speedShort}</span>
                  <input
                    type="text"
                    value={character.speed}
                    onChange={(e) => update('speed', e.target.value)}
                    className="dnd5e-badge-big-input"
                  />
                </label>
                <div className="dnd5e-hp-compact-badge">
                  <div className="dnd5e-hp-banner-top">
                    <div className="bag-b-title-group">
                      <PixelHeartSvg lowHp={isLowHp} />
                      <span className="dnd5e-badge-kicker">{i18n.ui.hpShort}</span>
                    </div>
                    <div className="dnd5e-hp-inputs">
                      <input
                        type="number"
                        value={character.hpCurrent}
                        onChange={(e) => update('hpCurrent', e.target.value)}
                        className="dnd5e-hp-num-input"
                      />
                      <span>/</span>
                      <input
                        type="number"
                        value={character.hpMax}
                        onChange={(e) => update('hpMax', e.target.value)}
                        className="dnd5e-hp-num-input"
                      />
                    </div>
                  </div>
                  <div className="sheet-hp-bar-track" style={{ width: '100%' }}>
                    <div className="sheet-hp-bar-fill" style={{ width: `${hpPct}%` }} />
                  </div>
                </div>
              </div>

              <DiscreteScrollBox variant="magic">
                <div className="sheet-v2-stack sheet-v2-stack--fill">
                  {/* Attacks Sub-panel */}
                  <div className="dnd5e-subpanel">
                    <div className="sheet-bento-subhead">
                      <h3 className="text-plumber-color bag-b-col-title">⚔️ {t.attacks}</h3>
                      <button
                        type="button"
                        onClick={addAttack}
                        className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
                        title={t.addAttack}
                      >
                        <PlusIcon />
                      </button>
                    </div>

                    <div className="bag-v2-list">
                      {character.attacks.map((attack) =>
                        editingAttackId === attack.id ? (
                          <div key={attack.id} className="bag-v2-edit-card">
                            <SheetRow onRemove={() => removeAttack(attack.id)}>
                              <Field label={t.fields.attackName} value={attack.name} onChange={(v) => updateAttack(attack.id, { name: v })} className="col-span-2" />
                              <Field label={t.fields.attackBonus} value={attack.bonus} onChange={(v) => updateAttack(attack.id, { bonus: v })} placeholder="+5" />
                              <Field label={t.fields.attackDamage} value={attack.damage} onChange={(v) => updateAttack(attack.id, { damage: v })} placeholder="1d8+3" />
                              <Field label={t.fields.attackType} value={attack.damageType} onChange={(v) => updateAttack(attack.id, { damageType: v })} placeholder={i18n.ui.damageTypePlaceholder} />
                              <Field label={t.fields.attackNotes} value={attack.notes} onChange={(v) => updateAttack(attack.id, { notes: v })} className="col-span-2" />
                            </SheetRow>
                            <div className="bag-v2-edit-actions">
                              <button
                                type="button"
                                className="bag-icon-btn bag-icon-btn--success bag-icon-btn--sm"
                                onClick={() => setEditingAttackId(null)}
                                title={i18n.ui.done}
                              >
                                <CheckIcon />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div key={attack.id} className="bag-v2-item dnd5e-attack-row">
                            <button
                              type="button"
                              className="bag-v2-item-btn"
                              onClick={() => setEditingAttackId(attack.id)}
                            >
                              <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">
                                {attack.bonus || '+0'}
                              </span>
                              <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span className="bag-v2-item-name">{attack.name || i18n.ui.newAttack}</span>
                                <span className="bag-v2-item-note">
                                  {[attack.damage, attack.damageType, attack.notes].filter(Boolean).join(' · ')}
                                </span>
                              </div>
                            </button>
                            <button
                              type="button"
                              className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
                              onClick={() => removeAttack(attack.id)}
                              title={i18n.ui.remove}
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        ),
                      )}
                      {character.attacks.length === 0 && (
                        <p className="text-galaxy-color bag-empty">{i18n.ui.noAttacks}</p>
                      )}
                    </div>
                  </div>

                  {/* Side-by-side Conjuração + Espaços & Truques + Magias */}
                  {isCaster && <SpellcastingSections {...classSectionProps} />}

                  {/* Class Features placed in Center Column so all 3 columns share height evenly */}
                  <ClassFeatureSection {...classSectionProps} />
                </div>
              </DiscreteScrollBox>
            </section>

            {/* ==============================================================
                RIGHT COLUMN: Coin Purse + Magic Items + Inventory + Notes
               ============================================================== */}
            <section className="bag-b-col bag-b-col--common">
              <div className="bag-b-col-head">
                <h2 className="text-ocean-color bag-b-col-title">
                  🎒 {i18n.ui.treasureHeader}
                </h2>
              </div>
              <DiscreteScrollBox variant="common">
                <div className="sheet-v2-stack sheet-v2-stack--fill">
                  {/* Compact Inline Coin Purse */}
                  <div className="dnd5e-coin-purse">
                    {COIN_FIELDS.map((coin) => (
                      <label key={coin.key} className="dnd5e-coin-box" style={{ borderColor: coin.color }}>
                        <span className="dnd5e-coin-tag" style={{ color: coin.color }}>
                          {pick(coin.label, coin.labelEn)}
                        </span>
                        <input
                          type="number"
                          value={character.currency[coin.key]}
                          onChange={(e) => updateCurrency(coin.key, e.target.value)}
                          className="dnd5e-coin-input"
                        />
                      </label>
                    ))}
                  </div>

                  {/* Magic Items */}
                  <div className="dnd5e-right-box">
                    <div className="sheet-bento-subhead">
                      <h3 className="text-phantom-color bag-b-col-title">
                        ✨ {t.magicItems} ({character.magicItems.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addMagicItem}
                        className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
                        title={t.addMagicItem}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                    <div className="bag-v2-list">
                      {character.magicItems.map((item) =>
                        editingMagicItemId === item.id ? (
                          <div key={item.id} className="bag-v2-edit-card">
                            <div className="sheet-row-fields sheet-row-fields-wide">
                              <Field label={t.fields.itemName} value={item.name} onChange={(v) => updateMagicItem(item.id, { name: v })} />
                              <CheckboxField label={t.fields.attuned} checked={item.attuned} onChange={(v) => updateMagicItem(item.id, { attuned: v })} />
                              <CheckboxField label={t.fields.equipped} checked={item.equipped} onChange={(v) => updateMagicItem(item.id, { equipped: v })} />
                              <CheckboxField label={t.fields.personal} checked={Boolean(item.personal)} onChange={(v) => updateMagicItem(item.id, { personal: v })} />
                              <TextArea label={t.fields.description} value={item.description} onChange={(v) => updateMagicItem(item.id, { description: v })} rows={2} />
                            </div>
                            <div className="bag-v2-edit-actions">
                              <button
                                type="button"
                                className="bag-icon-btn bag-icon-btn--success bag-icon-btn--sm"
                                onClick={() => setEditingMagicItemId(null)}
                                title={i18n.ui.done}
                              >
                                <CheckIcon />
                              </button>
                              <button
                                type="button"
                                className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
                                onClick={() => removeMagicItem(item.id)}
                                title={i18n.ui.remove}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <CompactSheetItem
                            key={item.id}
                            title={item.name}
                            meta={[
                              item.attuned ? t.fields.attuned : null,
                              item.equipped ? t.fields.equipped : null,
                              item.personal ? t.fields.personal : null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || undefined}
                            detail={item.description}
                            onEdit={() => setEditingMagicItemId(item.id)}
                            onRemove={() => removeMagicItem(item.id)}
                          />
                        ),
                      )}
                      {character.magicItems.length === 0 && (
                        <p className="text-galaxy-color bag-empty">{i18n.ui.noMagicItems}</p>
                      )}
                    </div>
                  </div>

                  {/* Common Inventory */}
                  <div className="dnd5e-right-box">
                    <div className="sheet-bento-subhead">
                      <h3 className="text-ocean-color bag-b-col-title">
                        🎒 {t.inventory} ({character.inventory.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addInventoryItem}
                        className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
                        title={t.addItem}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                    <div className="bag-v2-list">
                      {character.inventory.map((item) =>
                        editingInventoryItemId === item.id ? (
                          <div key={item.id} className="bag-v2-edit-card">
                            <div className="sheet-row-fields sheet-row-fields-wide">
                              <Field label={t.fields.item} value={item.name} onChange={(v) => updateInventoryItem(item.id, { name: v })} className="col-span-2" />
                              <Field label={t.fields.quantity} value={item.quantity} onChange={(v) => updateInventoryItem(item.id, { quantity: v })} type="number" />
                              <Field label={t.fields.notes} value={item.notes} onChange={(v) => updateInventoryItem(item.id, { notes: v })} className="col-span-2" />
                              <CheckboxField label={t.fields.personal} checked={Boolean(item.personal)} onChange={(v) => updateInventoryItem(item.id, { personal: v })} />
                            </div>
                            <div className="bag-v2-edit-actions">
                              <button
                                type="button"
                                className="bag-icon-btn bag-icon-btn--success bag-icon-btn--sm"
                                onClick={() => setEditingInventoryItemId(null)}
                                title={i18n.ui.done}
                              >
                                <CheckIcon />
                              </button>
                              <button
                                type="button"
                                className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
                                onClick={() => removeInventoryItem(item.id)}
                                title={i18n.ui.remove}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <CompactSheetItem
                            key={item.id}
                            title={item.name}
                            meta={[
                              item.quantity && `×${item.quantity}`,
                              item.notes,
                              item.personal ? t.fields.personal : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                            onEdit={() => setEditingInventoryItemId(item.id)}
                            onRemove={() => removeInventoryItem(item.id)}
                          />
                        ),
                      )}
                      {character.inventory.length === 0 && (
                        <p className="text-galaxy-color bag-empty">{i18n.ui.emptyBackpack}</p>
                      )}
                    </div>
                  </div>

                  {/* Character Notes */}
                  <div className="dnd5e-notes-compact">
                    <TextArea
                      label={t.fields.characterNotes}
                      value={character.notes}
                      onChange={(v) => update('notes', v)}
                      rows={3}
                      placeholder={t.fields.notesPlaceholder}
                    />
                  </div>
                </div>
              </DiscreteScrollBox>
            </section>
          </div>
        </fieldset>
      </div>
    </SnesAccentProvider>
  )
}
