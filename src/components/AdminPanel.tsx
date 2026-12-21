import { useEffect, useState } from 'react'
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
import { pt } from '../i18n/pt'
import { getProfileById, PLAYER_PROFILES } from '../data/profiles'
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
import { CharacterSummary } from './CharacterSummary'
import { ConfirmModal } from './ConfirmModal'
import { NotesPage } from './NotesPage'
import { BagPage } from './BagPage'
import { PsychedelicWizard } from './PsychedelicWizard'

const DM_CURSES = [
  '🎲 O MESTRE DECRETA: "Rolem Iniciativa! Um Cubo Gelatinoso caiu do teto da taverna!"',
  '🪨 EVENTO ALEATÓRIO DO MESTRE: "Pedras caem... mas só acertam o chapéu do bardo!"',
  '👁️ OLHO DE VECNA ATIVADO: "Todos os testes secretos de Percepção do grupo acabaram de falhar!"',
]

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
      title="Cubo Gelatinoso do Mestre (Clique para invocar Maldição do DM!)"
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

  const t = pt.admin
  const lt = pt.levelUp
  const cloudUnavailableText = import.meta.env.DEV ? t.cloudLocal : t.cloudOffline
  const grantCatalog = getMagicItemCatalog()

  const filteredCatalog = grantCatalog.filter(
    (entry) =>
      !itemSearch.trim() ||
      entry.name.toLowerCase().includes(itemSearch.trim().toLowerCase()) ||
      entry.rarity.toLowerCase().includes(itemSearch.trim().toLowerCase()),
  )

  useEffect(() => {
    if (!selected && characters.length > 0) {
      setSelected(characters[0]!)
    }
  }, [characters, selected])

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
    setDmCurseIndex((prev) => ((prev ?? -1) + 1) % DM_CURSES.length)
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

  useEffect(() => {
    void syncFromCloud()
  }, [])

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

  async function handleToggleMechanics() {
    if (!selected) return
    setGrantMessage(null)
    const unlocked = !selected.mechanicsUnlocked
    const fresh = selected.profileId
      ? (await fetchCharacterFromCloud(selected.profileId)).character
      : null
    const base = pickNewerCharacter(selected, fresh ?? undefined) ?? selected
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

  const selectedProfile = selected?.profileId ? getProfileById(selected.profileId) : undefined
  const canToggleMechanics = Boolean(selectedProfile && !selectedProfile.guestOnly)

  return (
    <div className="app-shell party-page bag-page bag-page--B admin-page-v2 admin-page--C">
      <PsychedelicWizard mode="admin" />

      {/* Unified DM Bento Header */}
      <header className="bag-header-v2">
        <div className="bag-header-brand">
          <img src="/sprites/dm-pixel.png" alt="" className="bag-header-sprite" />
          <div>
            <h1 className="snes-container-title has-galaxy-underline bag-v2-title">
              {t.title}
            </h1>
            <p className="sheet-v2-submeta text-nature-color">
              {cloudStatus === 'ok'
                ? t.cloudSynced
                : cloudStatus === 'offline'
                  ? cloudUnavailableText
                  : t.cloudHint}
            </p>
          </div>
          <PixelGelatinousCube sliding={cubeSliding} onPoke={triggerDmCurse} />
        </div>

        <div className="bag-header-actions">
          <div className="bag-search-box">
            <input
              type="search"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Filtrar relíquia..."
              className="bag-search-input"
            />
          </div>
          <button
            type="button"
            onClick={() => void syncFromCloud()}
            disabled={cloudStatus === 'loading'}
            className="bag-icon-btn"
            title={t.cloudRefresh}
          >
            <SyncPixelIcon />
          </button>
          <button
            type="button"
            onClick={() => setConfirmLevelUp(true)}
            disabled={characters.length === 0}
            className="bag-icon-btn bag-icon-btn--amber"
            title={t.levelUpAll}
          >
            <LevelUpArrowIcon />
          </button>
          <button
            type="button"
            onClick={() => setSharedPage('notes')}
            className="bag-icon-btn"
            title={pt.profiles.notesTile}
          >
            📜
          </button>
          <button
            type="button"
            onClick={() => setSharedPage('bag')}
            className="bag-icon-btn"
            title={pt.profiles.bagTile}
          >
            🎒
          </button>
          {selected && (
            <button
              type="button"
              onClick={() => handleExportOne(selected)}
              className="bag-icon-btn bag-icon-btn--success"
              title={t.exportCharacter}
            >
              <DownloadPixelIcon />
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="bag-icon-btn bag-icon-btn--danger"
            title={t.logout}
          >
            <BackArrowIcon />
          </button>
        </div>
      </header>

      {(dmCurseIndex !== null || levelUpMessage || grantMessage) && (
        <div className="notes-invisible-ink-banner" role="status">
          <span>
            {grantMessage ?? levelUpMessage ?? (dmCurseIndex !== null ? DM_CURSES[dmCurseIndex] : '')}
          </span>
        </div>
      )}

      {/* DESIGN C: Top Party Avatar Strip + 50/50 DM Workbench */}
      <div className="sheet-bento-c">
        <div className="admin-c-party-strip">
          {characters.map((character) => {
            const prof = character.profileId ? getProfileById(character.profileId) : undefined
            const isSel = selected?.id === character.id
            return (
              <button
                key={character.id}
                type="button"
                onClick={() => {
                  setSelected(character)
                  setGrantMessage(null)
                }}
                className={`admin-c-char-pill ${isSel ? 'is-active' : ''}`}
              >
                {prof && <img src={prof.image} alt="" className="bag-owner-avatar" />}
                <span>
                  {character.name}
                  {character.mechanicsUnlocked ? ' 🔓' : ''}
                </span>
                <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">Nv.{character.level}</span>
              </button>
            )
          })}
        </div>

        <div className="admin-c-workbench">
          <section className="bag-b-col bag-b-col--common">
            <div className="bag-b-col-head">
              <h2 className="text-ocean-color bag-b-col-title">
                📋 FICHA DO PERSONAGEM: {selected?.name ?? '—'}
              </h2>
              {canToggleMechanics && (
                <button
                  type="button"
                  onClick={() => void handleToggleMechanics()}
                  className={`bag-icon-btn bag-icon-btn--sm ${
                    selected?.mechanicsUnlocked ? 'bag-icon-btn--success' : 'bag-icon-btn--amber'
                  }`}
                  title={selected?.mechanicsUnlocked ? t.lockMechanics : t.unlockMechanics}
                  aria-pressed={Boolean(selected?.mechanicsUnlocked)}
                >
                  {selected?.mechanicsUnlocked ? '🔓' : '🔒'}
                </button>
              )}
            </div>
            <DiscreteScrollBox variant="common">
              {selected ? (
                <CharacterSummary character={selected} />
              ) : (
                <p className="text-galaxy-color bag-empty">{t.selectCharacter}</p>
              )}
            </DiscreteScrollBox>
          </section>

          <section className="bag-b-col bag-b-col--magic">
            <div className="bag-b-col-head">
              <div className="bag-b-title-group">
                <h2 className="text-phantom-color bag-b-col-title">✨ DISPENSADOR DE ITENS MÁGICOS</h2>
                <span className="bag-b-count">{filteredCatalog.length}</span>
              </div>
            </div>
            <DiscreteScrollBox variant="magic">
              {!selected ? (
                <p className="text-galaxy-color bag-empty">{t.selectCharacter}</p>
              ) : (
                <div className="bag-v2-slot-grid">
                  {filteredCatalog.map((entry) => {
                    const owned = characterHasCatalogItem(selected, entry.id)
                    return (
                      <div key={entry.id} className="bag-v2-item bag-v2-item--magic">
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
              )}
            </DiscreteScrollBox>
          </section>
        </div>
      </div>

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
