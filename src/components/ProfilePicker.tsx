import { useState } from 'react'
import { getVisibleProfiles, profileClassLabel, type PlayerProfile } from '../data/profiles'
import { i18n } from '../i18n'
import { profileToSnesColor, snesTextClass } from '../lib/snes'
import { AvatarFrame } from './AvatarFrame'
import { InspirationScreen } from './save/InspirationScreen'
import { PsychedelicWizard } from './PsychedelicWizard'

export type SharedPageId = 'notes' | 'bag'

interface ProfilePickerProps {
  includeGuests?: boolean
  onSelect: (profileId: string) => void
  onSelectShared: (page: SharedPageId) => void
}

/** Built per render so the labels follow the active language. */
function sharedTiles(): {
  id: SharedPageId
  brand: string
  title: string
  image: string
}[] {
  return [
    {
      id: 'notes',
      brand: i18n.profiles.notesTileBrand,
      title: i18n.profiles.notesTile,
      image: '/sprites/magic-scroll.png',
    },
    {
      id: 'bag',
      brand: i18n.profiles.bagTileBrand,
      title: i18n.profiles.bagTile,
      image: '/sprites/boi-bag-backpack.png',
    },
  ]
}

function LockBadge() {
  return (
    <span className="profile-readonly-badge" title={i18n.ui.guestReadOnly}>
      <svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor" shapeRendering="crispEdges">
        <rect x="3" y="2" width="6" height="1" />
        <rect x="3" y="3" width="1" height="3" />
        <rect x="8" y="3" width="1" height="3" />
        <rect x="2" y="5" width="8" height="6" />
        <rect x="5" y="7" width="2" height="2" fill="#000" />
      </svg>
      <span>{i18n.ui.viewOnly}</span>
    </span>
  )
}

export function ProfilePicker({
  includeGuests = false,
  onSelect,
  onSelectShared,
}: ProfilePickerProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [showRecap, setShowRecap] = useState(false)
  const [activeTab, setActiveTab] = useState<'main' | 'guests'>('main')

  const visibleProfiles = getVisibleProfiles(includeGuests)
  const mainProfiles = visibleProfiles.filter((p) => !p.guestOnly)
  const guestProfiles = visibleProfiles.filter((p) => p.guestOnly)

  if (showRecap) {
    return <InspirationScreen onBack={() => setShowRecap(false)} />
  }

  function renderProfileCard(profile: PlayerProfile) {
    const isHovered = hoveredId === profile.id
    const snesColor = profileToSnesColor(profile.id)
    const isReadonlyForGuest = includeGuests && !profile.guestOnly

    return (
      <button
        key={profile.id}
        type="button"
        onClick={() => onSelect(profile.id)}
        onMouseEnter={() => setHoveredId(profile.id)}
        onMouseLeave={() => setHoveredId(null)}
        style={{ '--card-accent': profile.accentColor } as React.CSSProperties}
        className={`profile-card profile-card-v2 ${isHovered ? 'is-hovered' : ''}`}
      >
        <div className="profile-avatar-wrap">
          <AvatarFrame
            src={profile.image}
            alt={`${profile.playerName} — ${profile.characterName}`}
            size="profile"
          />
          {isReadonlyForGuest && <LockBadge />}
        </div>

        <div className="profile-card-text">
          <p className={`profile-card-name ${snesTextClass(snesColor)}`}>{profile.characterName}</p>
          <p className="text-galaxy-color opacity-80">{profileClassLabel(profile)}</p>
        </div>
      </button>
    )
  }

  const isGuestTab = activeTab === 'guests' && guestProfiles.length > 0

  return (
    <div className="app-shell profile-page profile-page--C min-h-screen bg-black flex flex-col items-center">
      <PsychedelicWizard mode="profiles" />
      {/* Top Header + Compact Utility Dock */}
      <header className="profile-header-v2">
        <div className="profile-header-brand">
          <h1 className="snes-container-title has-galaxy-underline profile-title">
            {i18n.profiles.title}
          </h1>
          <p className="profile-header-sub text-galaxy-color">{i18n.profiles.subtitle}</p>
        </div>

        <nav className="profile-utility-dock" aria-label={i18n.profiles.utilitiesTitle}>
          <button
            type="button"
            className="profile-dock-btn profile-dock-btn--recap"
            onClick={() => setShowRecap(true)}
          >
            <img src="/sprites/recap-news.png" alt="" className="profile-dock-icon" />
            <div className="profile-dock-text">
              <span className="profile-dock-kicker">{i18n.recap.sessionKicker}</span>
              <span className="profile-dock-label">{i18n.profiles.recapNews}</span>
            </div>
          </button>

          {sharedTiles().map((tile) => (
            <button
              key={tile.id}
              type="button"
              className="profile-dock-btn"
              onClick={() => onSelectShared(tile.id)}
            >
              <img src={tile.image} alt="" className="profile-dock-icon" />
              <div className="profile-dock-text">
                <span className="profile-dock-kicker">{tile.brand}</span>
                <span className="profile-dock-label">{tile.title}</span>
              </div>
            </button>
          ))}
        </nav>
      </header>

      {/* SNES Tabbed Roster Stage */}
      <div className="profile-body-c">
        {guestProfiles.length > 0 ? (
          <div className="profile-c-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!isGuestTab}
              className={`profile-c-tab ${!isGuestTab ? 'is-active' : ''}`}
              onClick={() => setActiveTab('main')}
            >
              ★ {i18n.ui.mainGroup} ({mainProfiles.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isGuestTab}
              className={`profile-c-tab profile-c-tab--guest ${isGuestTab ? 'is-active' : ''}`}
              onClick={() => setActiveTab('guests')}
            >
              ✦ {i18n.ui.guests} ({guestProfiles.length})
            </button>
          </div>
        ) : (
          <div className="profile-c-tabs">
            <span className="profile-c-tab is-active">
              ★ {i18n.ui.partyName} ({mainProfiles.length})
            </span>
          </div>
        )}

        <section
          className={`profile-c-stage ${
            isGuestTab ? 'profile-c-stage--guest' : ''
          }`}
        >
          {!isGuestTab ? (
            <>
              {includeGuests && (
                <p className="profile-c-stage-note text-galaxy-color">
                  {i18n.ui.viewingMainGroup}
                </p>
              )}
              <div className="profile-grid-5">
                {mainProfiles.map((p) => renderProfileCard(p))}
              </div>
            </>
          ) : (
            <>
              <p className="profile-c-stage-note text-turquoise-color">
                {i18n.ui.pickGuestSheet}
              </p>
              <div className="profile-grid-4">
                {guestProfiles.map((p) => renderProfileCard(p))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
