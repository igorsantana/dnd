import { useEffect, useState, type ReactNode } from 'react'
import type { Character } from '../types/character'
import { mergeCharacterDefaults } from '../types/character'
import { downloadJson, loadAllCharacters, saveCharacter } from '../lib/storage'
import {
  fetchCharacterFromCloud,
  fetchCharactersFromCloud,
  mergeCharacterLists,
  pickNewerCharacter,
  pushCharacterToCloud,
} from '../lib/remote-storage'
import { clearSession } from '../lib/auth'
import { applyLevelUpToCharacter, buildLevelUpPreview } from '../lib/level-up'
import { saveLevelUpEvent } from '../lib/level-up-store'
import { parseLevel } from '../lib/class-features'
import {
  catalogEntryToMagicItem,
  characterHasCatalogItem,
  getMagicItemCatalog,
} from '../lib/magic-items'
import type { MagicItemCatalogEntry } from '../data/magic-item-catalog'
import { i18n } from '../i18n'
import { getProfileById, PLAYER_PROFILES, playerNameLabel } from '../data/profiles'
import { effectiveSubclassId } from '../data/subclasses'
import {
  BackArrowIcon,
  CheckIcon,
  DiscreteScrollBox,
  DownloadPixelIcon,
  LevelUpArrowIcon,
  PlusIcon,
  SyncPixelIcon,
} from './ui'
import {
  hpPercent,
  resolveSheetContext,
} from '../lib/admin-sheet'
import { AdminFullSheet, SheetIdentityPills } from './AdminSheetView'
import { downloadCharacterSheetPdf } from '../lib/character-sheet-pdf'
import { AvatarFrame } from './AvatarFrame'
import { ConfirmModal } from './ConfirmModal'
import { NotesPage } from './NotesPage'
import { BagPage } from './BagPage'
import { PsychedelicWizard } from './PsychedelicWizard'


function normalizeCharacter(character: Character): Character {
  const profile =
    (character.profileId ? getProfileById(character.profileId) : undefined) ??
    PLAYER_PROFILES.find(
      (entry) =>
        entry.characterName.toLowerCase() === character.name.trim().toLowerCase() &&
        entry.playerName.toLowerCase() === character.playerName.trim().toLowerCase(),
    )

  if (!profile) return character
  return mergeCharacterDefaults(
    character,
    profile.characterClass,
    profile.classLabel,
    profile.subclassLabel,
    profile.subclassId,
  )
}

function needsCloudMigration(source: Character, normalized: Character): boolean {
  if (
    (!source.spellAttackBonus && Boolean(normalized.spellAttackBonus)) ||
    (!source.spellSaveDC && Boolean(normalized.spellSaveDC)) ||
    (source.attacks?.length ?? 0) !== normalized.attacks.length
  ) {
    return true
  }
  if (source.subclass !== normalized.subclass) return true
  if (source.background !== normalized.background) return true
  if (JSON.stringify(source.spells ?? []) !== JSON.stringify(normalized.spells ?? [])) {
    return true
  }
  if (JSON.stringify(source.magicItems ?? []) !== JSON.stringify(normalized.magicItems ?? [])) {
    return true
  }
  const sourceStyle = source.classFeatures?.fightingStyle ?? ''
  const nextStyle = normalized.classFeatures?.fightingStyle ?? ''
  if (sourceStyle !== nextStyle) return true
  const sourceChoices = JSON.stringify(source.classFeatures?.choices ?? {})
  const nextChoices = JSON.stringify(normalized.classFeatures?.choices ?? {})
  return sourceChoices !== nextChoices
}

function normalizeCharacters(characters: Character[]): Character[] {
  return characters.map(normalizeCharacter)
}

/* --- Community CC0 DCSS-Style Sliding Pixel Gelatinous Cube Easter Egg --- */
function PixelGelatinousCube({
  sliding,
  onPoke,
}: {
  sliding: boolean
  onPoke: () => void
}) {
  return (
    <button
      type="button"
      onClick={onPoke}
      className={`gelatinous-cube-btn ${sliding ? 'is-sliding' : ''}`}
      title={i18n.ui.cubeTitle}
    >
      <svg viewBox="0 0 24 24" width="36" height="36" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" fill="#06b6d4" fillOpacity="0.45" />
        <rect x="2" y="5" width="20" height="14" fill="#22d3ee" fillOpacity="0.35" />
        <rect x="4" y="3" width="16" height="2" fill="#67e8f9" />
        <rect x="4" y="19" width="16" height="2" fill="#0891b2" />
        <rect x="7" y="8" width="5" height="5" fill="#f8fafc" />
        <rect x="8" y="9" width="1" height="1" fill="#0f172a" />
        <rect x="10" y="9" width="1" height="1" fill="#0f172a" />
        <rect x="14" y="11" width="2" height="6" fill="#fde047" />
        <rect x="13" y="13" width="4" height="1" fill="#f59e0b" />
      </svg>
    </button>
  )
}

export function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [characters, setCharacters] = useState<Character[]>(() =>
    normalizeCharacters(loadAllCharacters()),
  )
  const [selected, setSelected] = useState<Character | null>(null)
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'loading' | 'ok' | 'offline'>('idle')
  const [confirmLevelUp, setConfirmLevelUp] = useState(false)
  const [levelUpMessage, setLevelUpMessage] = useState<string | null>(null)
  const [sharedPage, setSharedPage] = useState<'notes' | 'bag' | null>(null)
  const [grantMessage, setGrantMessage] = useState<string | null>(null)
  const [grantingId, setGrantingId] = useState<string | null>(null)
  const [itemSearch, setItemSearch] = useState('')
  const [cubeSliding, setCubeSliding] = useState(false)
  const [dmCurseIndex, setDmCurseIndex] = useState<number | null>(null)
  const [showDispenser, setShowDispenser] = useState(false)

  const t = i18n.admin
  const lt = i18n.levelUp
  const cloudUnavailableText = import.meta.env.DEV ? t.cloudLocal : t.cloudOffline
  const grantCatalog = getMagicItemCatalog()

  const catalogQuery = itemSearch.trim().toLowerCase()
  const matchingCatalog = grantCatalog.filter(
    (entry) =>
      !catalogQuery ||
      entry.name.toLowerCase().includes(catalogQuery) ||
      entry.id.toLowerCase().includes(catalogQuery) ||
      entry.rarity.toLowerCase().includes(catalogQuery),
  )
  // Items the selected character already has sink to the end of the dispenser (shown greyed out).
  const filteredCatalog = selected
    ? [
        ...matchingCatalog.filter((entry) => !characterHasCatalogItem(selected, entry.id)),
        ...matchingCatalog.filter((entry) => characterHasCatalogItem(selected, entry.id)),
      ]
    : matchingCatalog

  useEffect(() => {
    if (!selected && characters.length > 0) {
      setSelected(characters[0]!)
    }
  }, [characters, selected])

  useEffect(() => {
    void syncFromCloud()
  }, [])

  if (sharedPage === 'notes') {
    return <NotesPage onBack={() => setSharedPage(null)} />
  }
  if (sharedPage === 'bag') {
    return <BagPage onBack={() => setSharedPage(null)} />
  }

  const sharedLevel = characters.length
    ? Math.min(...characters.map((c) => parseLevel(c.level)))
    : 5
  const nextLevel = Math.min(20, sharedLevel + 1)

  function triggerDmCurse() {
    setCubeSliding(true)
    setDmCurseIndex((prev) => ((prev ?? -1) + 1) % i18n.ui.dmCurses.length)
    setTimeout(() => setCubeSliding(false), 1500)
  }

  function handleConfirmLevelUp() {
    const previews = characters.map((character) => {
      const profile =
        (character.profileId ? getProfileById(character.profileId) : undefined) ??
        PLAYER_PROFILES.find(
          (entry) =>
            entry.characterName.toLowerCase() === character.name.trim().toLowerCase() &&
            entry.playerName.toLowerCase() === character.playerName.trim().toLowerCase(),
        )
      const characterClass = profile?.characterClass ?? 'fighter'
      const subclassId = effectiveSubclassId(character, profile, characterClass)
      return buildLevelUpPreview(character, characterClass, subclassId)
    })

    const updated = characters.map((character) => {
      const profile =
        (character.profileId ? getProfileById(character.profileId) : undefined) ??
        PLAYER_PROFILES.find(
          (entry) =>
            entry.characterName.toLowerCase() === character.name.trim().toLowerCase() &&
            entry.playerName.toLowerCase() === character.playerName.trim().toLowerCase(),
        )
      const characterClass = profile?.characterClass ?? 'fighter'
      const next = applyLevelUpToCharacter(character, characterClass)
      return saveCharacter(next)
    })

    saveLevelUpEvent(previews)
    setCharacters(normalizeCharacters(updated))
    if (selected) {
      const refreshed = updated.find(
        (c) => c.id === selected.id || c.profileId === selected.profileId,
      )
      setSelected(refreshed ? normalizeCharacter(refreshed) : null)
    }
    setConfirmLevelUp(false)
    setLevelUpMessage(lt.done(updated.length))
  }

  async function syncFromCloud() {
    setCloudStatus('loading')
    const { characters: remote, available } = await fetchCharactersFromCloud()
    const local = loadAllCharacters()
    const merged = normalizeCharacters(mergeCharacterLists(local, remote))
    setCharacters(merged)
    setCloudStatus(available ? 'ok' : 'offline')
    if (selected) {
      const updated = merged.find((c) => c.id === selected.id || c.profileId === selected.profileId)
      setSelected(updated ?? merged[0] ?? null)
    } else if (merged.length > 0) {
      setSelected(merged[0]!)
    }

    await Promise.all(
      merged.map(async (character) => {
        const source = remote.find(
          (entry) => entry.id === character.id || entry.profileId === character.profileId,
        )
        if (!source) return
        if (needsCloudMigration(source, character)) {
          await pushCharacterToCloud(character)
        }
      }),
    )
  }

  function handleExportOne(character: Character) {
    const profile = character.profileId ? getProfileById(character.profileId) : undefined
    const exportedCharacter = {
      ...character,
      ...(profile && { profileImageUrl: new URL(profile.image, window.location.origin).href }),
    }

    downloadJson(`${character.name.replace(/\s+/g, '-').toLowerCase()}.json`, exportedCharacter)
  }

  function handleLogout() {
    clearSession()
    onLogout()
  }

  async function handleGrantItem(entry: MagicItemCatalogEntry) {
    if (!selected) return
    setGrantMessage(null)
    if (characterHasCatalogItem(selected, entry.id)) {
      setGrantMessage(t.grantItemExists(entry.name))
      return
    }

    setGrantingId(entry.id)
    const next: Character = {
      ...selected,
      magicItems: [...(selected.magicItems ?? []), catalogEntryToMagicItem(entry)],
    }
    const savedLocal = saveCharacter(next)
    const savedCloud = await pushCharacterToCloud(savedLocal)
    const finalCharacter = normalizeCharacter(savedCloud ?? savedLocal)

    setCharacters((prev) =>
      prev.map((character) =>
        character.id === finalCharacter.id || character.profileId === finalCharacter.profileId
          ? finalCharacter
          : character,
      ),
    )
    setSelected(finalCharacter)
    setGrantMessage(
      savedCloud ? t.grantItemDone(entry.name, finalCharacter.name) : t.grantItemError,
    )
    setGrantingId(null)
  }

  async function handleToggleMechanics(target: Character) {
    setGrantMessage(null)
    const unlocked = !target.mechanicsUnlocked
    const fresh = target.profileId
      ? (await fetchCharacterFromCloud(target.profileId)).character
      : null
    const base = pickNewerCharacter(target, fresh ?? undefined) ?? target
    const savedLocal = saveCharacter({ ...base, mechanicsUnlocked: unlocked })
    const savedCloud = await pushCharacterToCloud(savedLocal)
    const finalCharacter = normalizeCharacter(savedCloud ?? savedLocal)

    setCharacters((prev) =>
      prev.map((character) =>
        character.id === finalCharacter.id || character.profileId === finalCharacter.profileId
          ? finalCharacter
          : character,
      ),
    )
    setSelected(finalCharacter)
    setGrantMessage(
      !savedCloud
        ? t.grantItemError
        : unlocked
          ? t.mechanicsUnlockedDone(finalCharacter.name)
          : t.mechanicsLockedDone(finalCharacter.name),
    )
  }

  const selectedCtx = selected ? resolveSheetContext(selected) : null

  function canToggleMechanics(character: Character): boolean {
    const profile = character.profileId ? getProfileById(character.profileId) : undefined
    return Boolean(profile && !profile.guestOnly)
  }

  function pickCharacter(character: Character) {
    if (selected?.id !== character.id) setShowDispenser(false)
    setSelected(character)
    setGrantMessage(null)
  }

  function toggleDispenserFor(character: Character) {
    if (selected?.id !== character.id) {
      setSelected(character)
      setGrantMessage(null)
      setShowDispenser(true)
      return
    }
    setShowDispenser((open) => !open)
  }

  const statusText =
    cloudStatus === 'ok'
      ? t.cloudSynced
      : cloudStatus === 'offline'
        ? cloudUnavailableText
        : cloudStatus === 'loading'
          ? t.cloudLoading
          : t.cloudHint

  /** Table-wide commands: sync, level up everyone, shared notes/bag, logout. */
  function renderTableCommands(labeled: boolean) {
    const extra = labeled ? ' admin-cmd-btn' : ''
    return (
      <>
        <button
          type="button"
          onClick={() => void syncFromCloud()}
          disabled={cloudStatus === 'loading'}
          className={`bag-icon-btn${extra}`}
          title={t.cloudRefresh}
        >
          <SyncPixelIcon />
          {labeled && <span>{i18n.ui.sync}</span>}
        </button>
        <button
          type="button"
          onClick={() => setConfirmLevelUp(true)}
          disabled={characters.length === 0}
          className={`bag-icon-btn bag-icon-btn--amber${extra}`}
          title={t.levelUpAll}
        >
          <LevelUpArrowIcon />
          {labeled && <span>{i18n.ui.allToLevel(nextLevel)}</span>}
        </button>
        <button
          type="button"
          onClick={() => setSharedPage('notes')}
          className={`bag-icon-btn${extra}`}
          title={i18n.profiles.notesTile}
        >
          📜
          {labeled && <span>{i18n.profiles.notesTileBrand}</span>}
        </button>
        <button
          type="button"
          onClick={() => setSharedPage('bag')}
          className={`bag-icon-btn${extra}`}
          title={i18n.profiles.bagTile}
        >
          🎒
          {labeled && <span>{i18n.profiles.bagTileBrand}</span>}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className={`bag-icon-btn bag-icon-btn--danger${extra}`}
          title={t.logout}
        >
          <BackArrowIcon />
          {labeled && <span>{t.logout}</span>}
        </button>
      </>
    )
  }

  /** Per-character commands: magic item dispenser, mechanics lock, JSON export. */
  function renderCharacterCommands(character: Character, labeled: boolean, small = false) {
    const extra = `${labeled ? ' admin-cmd-btn' : ''}${small ? ' bag-icon-btn--sm' : ''}`
    const dispenserOpen = showDispenser && selected?.id === character.id
    return (
      <>
        <button
          type="button"
          onClick={() => toggleDispenserFor(character)}
          className={`bag-icon-btn bag-icon-btn--amber${extra}${dispenserOpen ? ' is-active' : ''}`}
          title={t.grantItemTitle}
          aria-pressed={dispenserOpen}
        >
          🎁
          {labeled && <span>{i18n.ui.giveItem}</span>}
        </button>
        {canToggleMechanics(character) && (
          <button
            type="button"
            onClick={() => void handleToggleMechanics(character)}
            className={`bag-icon-btn${extra} ${
              character.mechanicsUnlocked ? 'bag-icon-btn--success' : 'bag-icon-btn--amber'
            }`}
            title={character.mechanicsUnlocked ? t.lockMechanics : t.unlockMechanics}
            aria-pressed={Boolean(character.mechanicsUnlocked)}
          >
            {character.mechanicsUnlocked ? '🔓' : '🔒'}
            {labeled && (
              <span>{character.mechanicsUnlocked ? i18n.ui.lockMechanicsShort : i18n.ui.unlockMechanicsShort}</span>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => handleExportOne(character)}
          className={`bag-icon-btn bag-icon-btn--success${extra}`}
          title={t.exportCharacter}
        >
          <DownloadPixelIcon />
          {labeled && <span>{i18n.ui.export}</span>}
        </button>
      </>
    )
  }

  function renderDispenser(className: string) {
    if (!selected || !showDispenser) return null
    return (
      <section className={`bag-b-col bag-b-col--magic admin-dispenser ${className}`}>
        <div className="bag-b-col-head">
          <div className="bag-b-title-group">
            <h2 className="text-phantom-color bag-b-col-title">✨ {i18n.ui.dispenser} · {selected.name}</h2>
            <span className="bag-b-count">{filteredCatalog.length}</span>
          </div>
          <div className="admin-dispenser-tools">
            <div className="bag-search-box">
              <input
                type="search"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder={i18n.ui.filterRelic}
                className="bag-search-input"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowDispenser(false)}
              className="bag-icon-btn bag-icon-btn--sm bag-icon-btn--danger"
              title={i18n.ui.closeDispenser}
            >
              ✖
            </button>
          </div>
        </div>
        <DiscreteScrollBox variant="magic">
          <div className="bag-v2-slot-grid">
            {filteredCatalog.map((entry) => {
              const owned = characterHasCatalogItem(selected, entry.id)
              return (
                <div
                  key={entry.id}
                  className={`bag-v2-item bag-v2-item--magic${owned ? ' admin-dispenser-item--owned' : ''}`}
                >
                  <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span className="bag-v2-item-name" title={entry.name}>
                      {entry.name}
                    </span>
                    <span className="bag-v2-item-note">
                      {t.grantItemRarity(entry.rarity, entry.typeLabel)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={owned || grantingId === entry.id}
                    onClick={() => void handleGrantItem(entry)}
                    className={`bag-icon-btn bag-icon-btn--sm ${
                      owned ? 'bag-icon-btn--success' : 'bag-icon-btn--amber'
                    }`}
                    title={owned ? t.grantItemOwned : t.grantItem}
                  >
                    {owned ? <CheckIcon /> : <PlusIcon />}
                  </button>
                </div>
              )
            })}
          </div>
        </DiscreteScrollBox>
      </section>
    )
  }

  function renderSheetHeader(actions: ReactNode) {
    if (!selected) return null
    return (
      <div className="sheet-page--C admin-sheet-header-wrap">
        <header className="dnd5e-header-banner">
          <div className="dnd5e-header-identity">
            {selectedCtx && (
              <AvatarFrame src={selectedCtx.profile.image} alt={selected.name} size="sm" />
            )}
            <div className="dnd5e-title-stack">
              <div className="dnd5e-name-row">
                <h1 className="snes-container-title bag-v2-title text-sunshine-color">{selected.name}</h1>
                <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">{i18n.ui.levelShort} {selected.level}</span>
                <span className="bag-v2-qty-badge">{i18n.ui.profShort} {selected.proficiencyBonus || '+3'}</span>
                {selected.playerName && (
                  <span className="bag-v2-qty-badge">🎮 {playerNameLabel(selected.playerName)}</span>
                )}
                {selected.mechanicsUnlocked && (
                  <span className="bag-v2-qty-badge bag-v2-qty-badge--success">🔓 {i18n.ui.unlockedBadge}</span>
                )}
              </div>
              {selectedCtx && <SheetIdentityPills ctx={selectedCtx} />}
            </div>
          </div>
          <div className="bag-header-actions">{actions}</div>
        </header>
      </div>
    )
  }

  function renderSheetArea() {
    if (!selected) {
      return (
        <p className="text-galaxy-color bag-empty">
          {characters.length === 0 ? t.noCharacters : t.selectCharacter}
        </p>
      )
    }
    return <AdminFullSheet character={selected} />
  }

  /* ---------------- DESIGN C: party tabs + player-identical sheet + SNES command menu ---------------- */
  function renderDesignC() {
    return (
      <div className="admin-c2-layout">
        <div className="admin-c2-menu-wrap">
          <nav className="admin-c2-menu" aria-label={i18n.ui.dmCommands}>
            <div className="admin-c2-menu-group">
              <span className="admin-c2-menu-title">▶ {i18n.ui.table}</span>
              {renderTableCommands(true)}
            </div>
            {selected && (
              <div className="admin-c2-menu-group">
                <span className="admin-c2-menu-title">▶ {selected.name.toUpperCase()}</span>
                {renderCharacterCommands(selected, true)}
              </div>
            )}
          </nav>
          {renderDispenser('admin-dispenser--drawer')}
        </div>

        <nav className="admin-c2-tabs" aria-label={i18n.ui.characters}>
          {characters.map((character) => {
            const ctx = resolveSheetContext(character)
            const isSel = selected?.id === character.id
            return (
              <button
                key={character.id}
                type="button"
                onClick={() => pickCharacter(character)}
                className={`admin-c2-tab ${isSel ? 'is-active' : ''}`}
                aria-current={isSel ? 'true' : undefined}
              >
                {ctx && <img src={ctx.profile.image} alt="" className="admin-roster-avatar" />}
                <span>
                  {isSel ? '▶ ' : ''}
                  {character.name}
                  {character.mechanicsUnlocked ? ' 🔓' : ''}
                </span>
                <span className="admin-c2-tab-hp">
                  <span className="sheet-hp-bar-fill" style={{ width: `${hpPercent(character)}%` }} />
                </span>
              </button>
            )
          })}
        </nav>

        {selected &&
          renderSheetHeader(
            <button
              type="button"
              onClick={() => void downloadCharacterSheetPdf(selected)}
              className="bag-icon-btn"
              title={i18n.sheet.downloadPdf}
              aria-label={i18n.sheet.downloadPdf}
            >
              <DownloadPixelIcon />
            </button>,
          )}
        <div className="admin-sheet-slot">{renderSheetArea()}</div>
      </div>
    )
  }

  return (
    <div className={`app-shell party-page bag-page bag-page--B admin-page-v2 admin-page--C`}>
      <PsychedelicWizard mode="admin" />

      <header className="bag-header-v2 admin-top-header">
        <div className="bag-header-brand">
          <img src="/sprites/dm-pixel.png" alt="" className="bag-header-sprite" />
          <div>
            <h1 className="snes-container-title has-galaxy-underline bag-v2-title">{t.title}</h1>
            <p className="sheet-v2-submeta text-nature-color">{statusText}</p>
          </div>
          <PixelGelatinousCube sliding={cubeSliding} onPoke={triggerDmCurse} />
        </div>

      </header>

      {(dmCurseIndex !== null || levelUpMessage || grantMessage) && (
        <div className="notes-invisible-ink-banner" role="status">
          <span>
            {grantMessage ?? levelUpMessage ?? (dmCurseIndex !== null ? i18n.ui.dmCurses[dmCurseIndex] : '')}
          </span>
        </div>
      )}

      {renderDesignC()}

      {confirmLevelUp && (
        <ConfirmModal
          title={lt.confirmTitle}
          body={lt.confirmBody(sharedLevel, nextLevel, characters.length)}
          confirmLabel={lt.confirm}
          cancelLabel={lt.cancel}
          onConfirm={handleConfirmLevelUp}
          onCancel={() => setConfirmLevelUp(false)}
        />
      )}
    </div>
  )
}
