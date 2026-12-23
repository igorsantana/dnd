import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Character, Currency, InventoryItem } from '../types/character'
import { PLAYER_PROFILES, getProfileById } from '../data/profiles'
import { fetchCharactersFromCloud } from '../lib/remote-storage'
import { fetchPartyBag, pushPartyBag } from '../lib/party-storage'
import { i18n, locale, pick } from '../i18n'
import {
  Field,
  PrimaryButton,
  TextArea,
} from './ui'
import { PsychedelicWizard } from './PsychedelicWizard'

interface BagPageProps {
  onBack: () => void
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline'
type MagicSortMode = 'alpha' | 'rarity' | 'player'
type CommonSortMode = 'alpha' | 'player'

interface OwnerRef {
  profileId: string
  name: string
  image: string
}

interface AggregatedInventoryRow {
  key: string
  name: string
  quantity: number
  owners: OwnerRef[]
}

type MagicRarity = 'common' | 'uncommon' | 'rare' | 'veryRare' | 'legendary' | 'unknown'

interface AggregatedMagicRow {
  key: string
  name: string
  attuned: boolean
  description: string
  rarity: MagicRarity
  rarityRank: number
  owners: OwnerRef[]
}

type CoinKey = keyof Currency

const SAVE_DEBOUNCE_MS = 1000
const POLL_MS = 4000
const ITEM_NAME_MAX_CHARS = 38

const COIN_ORDER: { key: CoinKey; label: string; labelEn: string; className: string }[] = [
  { key: 'copper', label: 'pc', labelEn: 'cp', className: 'bag-coin--copper' },
  { key: 'silver', label: 'pp', labelEn: 'sp', className: 'bag-coin--silver' },
  { key: 'electrum', label: 'pe', labelEn: 'ep', className: 'bag-coin--electrum' },
  { key: 'gold', label: 'po', labelEn: 'gp', className: 'bag-coin--gold' },
  { key: 'platinum', label: 'pl', labelEn: 'pp', className: 'bag-coin--platinum' },
]

const PLAYER_SORT_ORDER: Record<string, number> = {
  honda: 1,
  antunes: 2,
  keiti: 3,
  rafael: 4,
  leozin: 5,
}

const KNOWN_MAGIC_RARITY: Array<[RegExp, MagicRarity]> = [
  [/oathbow/i, 'veryRare'],
  [/camis[aã]o de escamas de drag[aã]o|dragon scale mail/i, 'veryRare'],
  [/wakened dragon vessel/i, 'veryRare'],
  [/spell-refueling ring/i, 'rare'],
  [/espelho do passado/i, 'rare'],
  [/caixa do boi feroz/i, 'rare'],
  [/capa do falecido touro/i, 'rare'],
  [/manopla de gwaeron/i, 'rare'],
  [/machado grande de harshnag/i, 'rare'],
  [/arrow-catching shield/i, 'rare'],
  [/arcane grimoire/i, 'uncommon'],
  [/bag of tricks/i, 'uncommon'],
  [/eyes of the eagle/i, 'uncommon'],
  [/helm of comprehending languages/i, 'uncommon'],
  [/lanterna da revela[cç][aã]o|lantern of revealing/i, 'uncommon'],
  [/stone of good luck/i, 'uncommon'],
  [/boots of the winterlands/i, 'uncommon'],
  [/antimagic leather case/i, 'uncommon'],
  [/b[uú]ssola m[aá]gica/i, 'common'],
  [/instrument of scribing/i, 'common'],
  [/pipe of remembrance/i, 'common'],
  [/tankard of sobriety/i, 'common'],
]

const RARITY_INFO: Record<MagicRarity, { rank: number; label: string; labelEn: string }> = {
  legendary: { rank: 5, label: 'Lendário', labelEn: 'Legendary' },
  veryRare: { rank: 4, label: 'Muito Raro', labelEn: 'Very Rare' },
  rare: { rank: 3, label: 'Raro', labelEn: 'Rare' },
  uncommon: { rank: 2, label: 'Incomum', labelEn: 'Uncommon' },
  common: { rank: 1, label: 'Comum', labelEn: 'Common' },
  unknown: { rank: 0, label: 'Mágico', labelEn: 'Magic' },
}

function rarityName(rarity: MagicRarity): string {
  const info = RARITY_INFO[rarity]
  return pick(info.label, info.labelEn)
}

function detectMagicRarity(name: string, description: string): MagicRarity {
  const combined = `${name} ${description}`.toLowerCase()
  if (combined.includes('very rare') || combined.includes('muito rara') || combined.includes('muito raro')) {
    return 'veryRare'
  }
  if (combined.includes('legendary') || combined.includes('lendária') || combined.includes('lendário')) {
    return 'legendary'
  }
  if (combined.includes('uncommon') || combined.includes('incomum')) {
    return 'uncommon'
  }
  if (/\brare\b|\brara\b|\braro\b/i.test(combined)) {
    return 'rare'
  }
  if (/\bcommon\b|\bcomum\b/i.test(combined)) {
    return 'common'
  }
  for (const [pattern, rarity] of KNOWN_MAGIC_RARITY) {
    if (pattern.test(name)) return rarity
  }
  return 'unknown'
}

function truncateItemLabel(text: string, max = ITEM_NAME_MAX_CHARS): string {
  const clean = text.trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

function normalizeItemName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

function parseQty(value: string | undefined): number {
  const n = Number.parseFloat(String(value ?? '1').replace(',', '.'))
  return Number.isFinite(n) ? n : 1
}

function formatQty(n: number): string {
  if (!Number.isFinite(n)) return '1'
  if (Math.abs(n - Math.round(n)) < 0.001) return String(Math.round(n))
  return n.toLocaleString(locale(), { maximumFractionDigits: 2 })
}

function parseCoin(value: string | undefined): number {
  const n = Number.parseInt(String(value ?? '0').replace(/\D/g, ''), 10)
  return Number.isFinite(n) ? n : 0
}

function aggregateCurrency(characters: Character[]): Record<CoinKey, number> {
  const totals: Record<CoinKey, number> = {
    copper: 0,
    silver: 0,
    electrum: 0,
    gold: 0,
    platinum: 0,
  }
  for (const character of characters) {
    if (!ownerFromCharacter(character)) continue
    const c = character.currency
    if (!c) continue
    totals.copper += parseCoin(c.copper)
    totals.silver += parseCoin(c.silver)
    totals.electrum += parseCoin(c.electrum)
    totals.gold += parseCoin(c.gold)
    totals.platinum += parseCoin(c.platinum)
  }
  return totals
}

/* --- Custom Discrete SNES Scroll Container --- */

function DiscreteScrollBox({
  variant,
  children,
}: {
  variant: 'boi' | 'magic' | 'common'
  children: React.ReactNode
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ visible: boolean; heightPct: number; topPct: number }>({
    visible: false,
    heightPct: 0,
    topPct: 0,
  })

  const updateScroll = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    if (scrollHeight <= clientHeight + 2) {
      setThumb((prev) => (prev.visible ? { visible: false, heightPct: 0, topPct: 0 } : prev))
      return
    }
    const rawHeight = (clientHeight / scrollHeight) * 100
    const heightPct = Math.max(14, Math.min(92, rawHeight))
    const maxScroll = Math.max(1, scrollHeight - clientHeight)
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll))
    const topPct = progress * (100 - heightPct)
    setThumb({ visible: true, heightPct, topPct })
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    updateScroll()
    const ro = new ResizeObserver(updateScroll)
    ro.observe(el)
    if (el.firstElementChild) {
      ro.observe(el.firstElementChild)
    }
    window.addEventListener('resize', updateScroll)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateScroll)
    }
  }, [updateScroll, children])

  return (
    <div className={`bag-b-scroll-wrap bag-b-scroll-wrap--${variant}`}>
      <div ref={viewportRef} onScroll={updateScroll} className="bag-b-scroll">
        {children}
      </div>
      {thumb.visible && (
        <div className="bag-discrete-rail" aria-hidden="true">
          <div
            className="bag-discrete-thumb"
            style={{
              height: `${thumb.heightPct}%`,
              top: `${thumb.topPct}%`,
            }}
          />
        </div>
      )}
    </div>
  )
}

/* --- 8-bit Pixel Art Icons for Buttons --- */

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      className={className}
      aria-hidden="true"
      shapeRendering="crispEdges"
      fill="currentColor"
    >
      <rect x="5" y="1" width="6" height="1" />
      <rect x="2" y="2" width="12" height="2" />
      <rect x="3" y="5" width="10" height="10" />
      <rect x="5" y="7" width="1" height="6" fill="#000" />
      <rect x="8" y="7" width="1" height="6" fill="#000" />
      <rect x="10" y="7" width="1" height="6" fill="#000" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="2" width="2" height="12" />
      <rect x="2" y="7" width="12" height="2" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="12" y="3" width="2" height="2" />
      <rect x="10" y="5" width="2" height="2" />
      <rect x="8" y="7" width="2" height="2" />
      <rect x="6" y="9" width="2" height="2" />
      <rect x="4" y="7" width="2" height="2" />
      <rect x="2" y="5" width="2" height="2" />
    </svg>
  )
}

function SortAlphaIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="2" width="3" height="1" />
      <rect x="1" y="3" width="1" height="5" />
      <rect x="5" y="3" width="1" height="5" />
      <rect x="2" y="5" width="3" height="1" />
      <rect x="1" y="9" width="5" height="1" />
      <rect x="4" y="10" width="2" height="1" />
      <rect x="3" y="11" width="2" height="1" />
      <rect x="1" y="12" width="2" height="1" />
      <rect x="1" y="13" width="5" height="1" />
      <rect x="11" y="2" width="2" height="9" />
      <rect x="9" y="9" width="6" height="2" />
      <rect x="10" y="11" width="4" height="2" />
      <rect x="11" y="13" width="2" height="1" />
    </svg>
  )
}

function SortRarityIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="5" y="2" width="6" height="2" />
      <rect x="3" y="4" width="10" height="2" />
      <rect x="2" y="6" width="12" height="2" />
      <rect x="4" y="8" width="8" height="2" />
      <rect x="6" y="10" width="4" height="2" />
      <rect x="7" y="12" width="2" height="2" />
      <rect x="5" y="4" width="2" height="2" fill="#fff" fillOpacity="0.45" />
    </svg>
  )
}

function SortPlayerIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="6" y="2" width="4" height="4" />
      <rect x="5" y="3" width="6" height="2" />
      <rect x="4" y="8" width="8" height="2" />
      <rect x="3" y="10" width="10" height="4" />
    </svg>
  )
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="6" y="3" width="2" height="2" />
      <rect x="4" y="5" width="2" height="2" />
      <rect x="2" y="7" width="12" height="2" />
      <rect x="4" y="9" width="2" height="2" />
      <rect x="6" y="11" width="2" height="2" />
    </svg>
  )
}

function MarioCoin({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M5 1h6v1H5V1zm-2 2h2V2H4v1H3v2H2v6h1v2h1v1h2v1h6v-1h2v-1h1v-2h1V5h-1V3h-1V2h-2v1H5V3H3zm1 1h1V3H4v1zm8 0h1V3h-1v1zM3 5h1V4H3v1zm10 0h1V4h-1v1zM2 6h1V5H2v1zm12 0h1V5h-1v1zm0 5h1V7h-1v4zM2 11h1V7H2v4zm1 2h1v-1H3v1zm10 0h1v-1h-1v1zM5 14h1v-1H5v1zm5 0h1v-1h-1v1z"
      />
      <path fill="#000" fillOpacity="0.22" d="M6 3h4v1H6V3zM4 5h1V4H4v1zm7 0h1V4h-1v1zM5 12h6v1H5v-1z" />
      <path fill="#fff" fillOpacity="0.35" d="M5 4h1v5H5V4zm1-1h3v1H6V3z" />
      <rect x="7" y="5" width="2" height="5" fill="#000" fillOpacity="0.28" />
    </svg>
  )
}

function ownerFromCharacter(character: Character): OwnerRef | null {
  const profileId = character.profileId
  const profile = profileId ? getProfileById(profileId) : undefined
  const fallback = PLAYER_PROFILES.find(
    (p) =>
      p.characterName.toLowerCase() === character.name.trim().toLowerCase() ||
      p.id === character.profileId,
  )
  const resolved = profile ?? fallback
  if (!resolved || resolved.guestOnly) return null
  return {
    profileId: resolved.id,
    name: resolved.characterName,
    image: resolved.image,
  }
}

function aggregateInventory(characters: Character[]): AggregatedInventoryRow[] {
  const map = new Map<string, AggregatedInventoryRow>()
  for (const character of characters) {
    const owner = ownerFromCharacter(character)
    if (!owner) continue
    for (const item of character.inventory ?? []) {
      if (item.personal) continue
      const name = item.name?.trim()
      if (!name) continue
      const key = normalizeItemName(name)
      const existing = map.get(key)
      const qty = parseQty(item.quantity)
      if (existing) {
        existing.quantity += qty
        if (!existing.owners.some((o) => o.profileId === owner.profileId)) {
          existing.owners.push(owner)
        }
      } else {
        map.set(key, { key, name, quantity: qty, owners: [owner] })
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, locale()))
}

function aggregateMagic(characters: Character[]): AggregatedMagicRow[] {
  const map = new Map<string, AggregatedMagicRow>()
  for (const character of characters) {
    const owner = ownerFromCharacter(character)
    if (!owner) continue
    for (const item of character.magicItems ?? []) {
      if (item.personal) continue
      const name = item.name?.trim()
      if (!name) continue
      const key = `${normalizeItemName(name)}::${item.attuned ? '1' : '0'}`
      const existing = map.get(key)
      if (existing) {
        if (!existing.owners.some((o) => o.profileId === owner.profileId)) {
          existing.owners.push(owner)
        }
      } else {
        const desc = item.description?.trim() ?? ''
        const rarity = detectMagicRarity(name, desc)
        const info = RARITY_INFO[rarity]
        map.set(key, {
          key,
          name,
          attuned: Boolean(item.attuned),
          description: desc,
          rarity,
          rarityRank: info.rank,
          owners: [owner],
        })
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, locale()))
}

function OwnerAvatars({ owners }: { owners: OwnerRef[] }) {
  return (
    <span className="bag-owner-row" aria-label={owners.map((o) => o.name).join(', ')}>
      {owners.map((owner) => (
        <img
          key={owner.profileId}
          src={owner.image}
          alt={owner.name}
          title={owner.name}
          className="bag-owner-avatar"
        />
      ))}
    </span>
  )
}

function MagicItemModal({
  item,
  onClose,
}: {
  item: AggregatedMagicRow
  onClose: () => void
}) {
  const t = i18n.partyBag

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="snes-modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="snes-container snes-panel has-grey-bg snes-modal bag-magic-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-magic-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="bag-magic-modal-title"
          className="snes-container-title has-galaxy-underline"
        >
          {item.name}
        </h2>
        <p className="text-galaxy-color bag-magic-modal-meta">
          {rarityName(item.rarity)}
          {item.attuned ? ` · ${t.attuned}` : ''}
        </p>
        <p className="text-galaxy-color snes-modal-body bag-magic-modal-body">
          {item.description || t.noDescription}
        </p>
        <div className="bag-magic-modal-owners">
          <span className="bag-panel-hint text-galaxy-color">{t.ownersLabel}</span>
          <OwnerAvatars owners={item.owners} />
        </div>
        <div className="snes-modal-actions">
          <PrimaryButton type="button" color="galaxy" onClick={onClose}>
            {t.close}
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}

export function BagPage({ onBack }: BagPageProps) {
  const t = i18n.partyBag
  const [characters, setCharacters] = useState<Character[]>([])
  const [bagItems, setBagItems] = useState<InventoryItem[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedMagic, setSelectedMagic] = useState<AggregatedMagicRow | null>(null)
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [cloudHint, setCloudHint] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [magicSort, setMagicSort] = useState<MagicSortMode>('alpha')
  const [commonSort, setCommonSort] = useState<CommonSortMode>('alpha')
  const remoteUpdatedAtRef = useRef('')
  const dirtyRef = useRef(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const commonRows = useMemo(() => aggregateInventory(characters), [characters])
  const magicRows = useMemo(() => aggregateMagic(characters), [characters])
  const partyCoins = useMemo(() => aggregateCurrency(characters), [characters])

  const filteredCommon = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const base = q
      ? commonRows.filter((r) => r.name.toLowerCase().includes(q))
      : [...commonRows]

    if (commonSort === 'player') {
      base.sort((a, b) => {
        const aMulti = a.owners.length > 1
        const bMulti = b.owners.length > 1
        if (aMulti !== bMulti) return aMulti ? 1 : -1
        if (aMulti && bMulti) {
          return a.name.localeCompare(b.name, locale())
        }
        const aOwner = a.owners[0]
        const bOwner = b.owners[0]
        const aOrder = PLAYER_SORT_ORDER[aOwner?.profileId ?? ''] ?? 99
        const bOrder = PLAYER_SORT_ORDER[bOwner?.profileId ?? ''] ?? 99
        if (aOrder !== bOrder) return aOrder - bOrder
        return a.name.localeCompare(b.name, locale())
      })
    } else {
      base.sort((a, b) => a.name.localeCompare(b.name, locale()))
    }
    return base
  }, [commonRows, searchQuery, commonSort])

  const filteredMagic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const base = q
      ? magicRows.filter((r) => r.name.toLowerCase().includes(q))
      : [...magicRows]

    if (magicSort === 'rarity') {
      base.sort((a, b) => {
        if (b.rarityRank !== a.rarityRank) return b.rarityRank - a.rarityRank
        return a.name.localeCompare(b.name, locale())
      })
    } else if (magicSort === 'player') {
      base.sort((a, b) => {
        const aOwner = a.owners[0]
        const bOwner = b.owners[0]
        const aOrder = PLAYER_SORT_ORDER[aOwner?.profileId ?? ''] ?? 99
        const bOrder = PLAYER_SORT_ORDER[bOwner?.profileId ?? ''] ?? 99
        if (aOrder !== bOrder) return aOrder - bOrder
        return a.name.localeCompare(b.name, locale())
      })
    } else {
      base.sort((a, b) => a.name.localeCompare(b.name, locale()))
    }
    return base
  }, [magicRows, searchQuery, magicSort])

  const filteredBagItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return bagItems
    return bagItems.filter(
      (i) => i.name.toLowerCase().includes(q) || (i.notes ?? '').toLowerCase().includes(q),
    )
  }, [bagItems, searchQuery])

  const persistBag = useCallback(async (items: InventoryItem[]) => {
    setStatus('saving')
    const saved = await pushPartyBag(items)
    if (!saved) {
      setStatus('error')
      return
    }
    remoteUpdatedAtRef.current = saved.updatedAt
    dirtyRef.current = false
    setBagItems(saved.items)
    setStatus('saved')
  }, [])

  const scheduleSave = useCallback(
    (items: InventoryItem[]) => {
      dirtyRef.current = true
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        void persistBag(items)
      }, SAVE_DEBOUNCE_MS)
    },
    [persistBag],
  )

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const [{ characters: remote, available }, bag] = await Promise.all([
        fetchCharactersFromCloud(),
        fetchPartyBag(),
      ])
      if (cancelled) return
      if (!available) {
        setCloudHint(i18n.admin.cloudOffline)
      }
      setCharacters(remote)
      if (!bag.available) {
        setStatus('offline')
        return
      }
      setBagItems(bag.doc?.items ?? [])
      remoteUpdatedAtRef.current = bag.doc?.updatedAt ?? ''
      setStatus('saved')
    })()
    return () => {
      cancelled = true
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      void fetchCharactersFromCloud().then(({ characters: remote, available }) => {
        if (available) setCharacters(remote)
      })
      if (dirtyRef.current) return
      void fetchPartyBag().then(({ doc, available }) => {
        if (!available || !doc) return
        if (!doc.updatedAt || doc.updatedAt === remoteUpdatedAtRef.current) return
        remoteUpdatedAtRef.current = doc.updatedAt
        setBagItems(doc.items)
        setStatus('saved')
      })
    }, POLL_MS)
    return () => window.clearInterval(timer)
  }, [])

  function updateBagItems(next: InventoryItem[]) {
    setBagItems(next)
    scheduleSave(next)
  }

  function addBagItem() {
    const item: InventoryItem = {
      id: crypto.randomUUID(),
      name: '',
      quantity: '1',
      notes: '',
    }
    updateBagItems([...bagItems, item])
    setEditingId(item.id)
  }

  function updateBagItem(id: string, patch: Partial<InventoryItem>) {
    updateBagItems(bagItems.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function removeBagItem(id: string) {
    updateBagItems(bagItems.filter((item) => item.id !== id))
    if (editingId === id) setEditingId(null)
  }

  const statusLabel =
    status === 'saving'
      ? t.saving
      : status === 'saved'
        ? t.saved
        : status === 'error'
          ? t.error
          : status === 'offline'
            ? t.offline
            : ''

  return (
    <div className="app-shell party-page bag-page bag-page--B bg-black">
      <PsychedelicWizard mode="bag" />
      {/* Redesigned Treasury Header */}
      <header className="bag-header-v2">
        <div className="bag-header-brand">
          <img src="/sprites/boi-bag-backpack.png" alt="" className="bag-header-sprite" />
          <h1 className="snes-container-title has-sunshine-underline bag-v2-title">
            {t.title}
          </h1>
          {cloudHint && (
            <p className="text-plumber-color party-page-subtitle">{cloudHint}</p>
          )}
        </div>

        <div className="bag-treasury-bar" aria-label={t.partyCoins}>
          {COIN_ORDER.map((coin) => (
            <span key={coin.key} className={`bag-coin-chip ${coin.className}`} title={pick(coin.label, coin.labelEn)}>
              <MarioCoin className="bag-coin-icon" />
              <span className="bag-coin-amount">{partyCoins[coin.key]}</span>
              <span className="bag-coin-label">{pick(coin.label, coin.labelEn)}</span>
            </span>
          ))}
        </div>

        <div className="bag-header-actions">
          <div className="bag-search-box">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={i18n.ui.searchItem}
              className="bag-search-input"
            />
          </div>
          {statusLabel && (
            <span className="text-galaxy-color party-sync-status" role="status">
              {statusLabel}
            </span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="bag-icon-btn bag-icon-btn--danger"
            title={i18n.partyShared.back}
            aria-label={i18n.partyShared.back}
          >
            <BackArrowIcon />
          </button>
        </div>
      </header>

      {/* DESIGN B: Asymmetric Bento Vault — Left Saco do Boi + Right Stacked Magic & Common */}
      <div className="bag-body-bento">
        <section className="bag-b-col bag-b-col--boi bag-bento-main">
          <div className="bag-b-col-head">
            <div className="bag-b-title-group">
              <h2 className="text-sunshine-color bag-b-col-title">🎒 {t.boiTitle}</h2>
              <span className="bag-b-count">{filteredBagItems.length}</span>
            </div>
            <button
              type="button"
              onClick={addBagItem}
              className="bag-icon-btn bag-icon-btn--amber"
              title={t.addItem}
              aria-label={t.addItem}
            >
              <PlusIcon />
            </button>
          </div>

          <DiscreteScrollBox variant="boi">
            <div className="bag-v2-list">
              {filteredBagItems.map((item) =>
                editingId === item.id ? (
                  <div key={item.id} className="bag-v2-edit-card">
                    <div className="sheet-row-fields bag-edit-row">
                      <Field
                        label={i18n.sheet.fields.itemName}
                        value={item.name}
                        onChange={(v) => updateBagItem(item.id, { name: v })}
                      />
                      <Field
                        label={i18n.sheet.fields.quantity}
                        value={item.quantity}
                        onChange={(v) => updateBagItem(item.id, { quantity: v })}
                      />
                      <TextArea
                        label={i18n.sheet.fields.notes}
                        value={item.notes}
                        onChange={(v) => updateBagItem(item.id, { notes: v })}
                        rows={2}
                      />
                      <div className="bag-v2-edit-actions">
                        <button
                          type="button"
                          className="bag-icon-btn bag-icon-btn--success"
                          onClick={() => setEditingId(null)}
                          title={t.doneEditing}
                          aria-label={t.doneEditing}
                        >
                          <CheckIcon />
                        </button>
                        <button
                          type="button"
                          className="bag-icon-btn bag-icon-btn--danger"
                          onClick={() => removeBagItem(item.id)}
                          title={t.remove}
                          aria-label={t.remove}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={item.id} className="bag-v2-item bag-v2-item--boi">
                    <button
                      type="button"
                      className="bag-v2-item-btn"
                      onClick={() => setEditingId(item.id)}
                      title={[item.name, item.notes].filter(Boolean).join(' — ')}
                    >
                      <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">
                        {item.quantity || '1'}×
                      </span>
                      <div className="bag-v2-item-main">
                        <span className="bag-v2-item-name">
                          {truncateItemLabel(item.name || t.empty)}
                        </span>
                      </div>
                      <img
                        src="/sprites/boi-bag-backpack.png"
                        alt={t.boiTitle}
                        className="bag-owner-avatar"
                      />
                    </button>
                    <button
                      type="button"
                      className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
                      onClick={() => removeBagItem(item.id)}
                      title={t.remove}
                      aria-label={t.remove}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                ),
              )}
              {filteredBagItems.length === 0 && (
                <p className="text-galaxy-color bag-empty">{t.empty}</p>
              )}
            </div>
          </DiscreteScrollBox>
        </section>

        <div className="bag-bento-right">
          {/* Magic Items Panel */}
          <section className="bag-b-col bag-b-col--magic">
            <div className="bag-b-col-head">
              <div className="bag-b-title-group">
                <h2 className="text-phantom-color bag-b-col-title">✨ {t.magicTitle}</h2>
                <span className="bag-b-count">{filteredMagic.length}</span>
              </div>

              <div className="bag-sort-bar" role="group" aria-label={i18n.ui.sortMagicItems}>
                <button
                  type="button"
                  onClick={() => setMagicSort('alpha')}
                  title={i18n.ui.sortAlpha}
                  aria-label={i18n.ui.sortAlpha}
                  className={`bag-icon-btn bag-icon-btn--sm ${magicSort === 'alpha' ? 'is-active' : ''}`}
                >
                  <SortAlphaIcon />
                </button>
                <button
                  type="button"
                  onClick={() => setMagicSort('rarity')}
                  title={i18n.ui.sortRarity}
                  aria-label={i18n.ui.sortRarity}
                  className={`bag-icon-btn bag-icon-btn--sm ${magicSort === 'rarity' ? 'is-active' : ''}`}
                >
                  <SortRarityIcon />
                </button>
                <button
                  type="button"
                  onClick={() => setMagicSort('player')}
                  title={i18n.ui.sortPlayer}
                  aria-label={i18n.ui.sortPlayer}
                  className={`bag-icon-btn bag-icon-btn--sm ${magicSort === 'player' ? 'is-active' : ''}`}
                >
                  <SortPlayerIcon />
                </button>
              </div>
            </div>

            <DiscreteScrollBox variant="magic">
              <div className="bag-v2-slot-grid">
                {filteredMagic.map((row) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => setSelectedMagic(row)}
                    title={`${row.name} (${rarityName(row.rarity)})`}
                    className={`bag-v2-item bag-v2-item--magic bag-v2-item--slot bag-rarity--${row.rarity}`}
                  >
                    <span className={`bag-rarity-dot bag-rarity-dot--${row.rarity}`} title={rarityName(row.rarity)} />
                    <div className="bag-v2-item-main">
                      <span className="bag-v2-item-name">
                        {truncateItemLabel(row.name)}
                      </span>
                    </div>
                    <OwnerAvatars owners={row.owners} />
                  </button>
                ))}
                {filteredMagic.length === 0 && (
                  <p className="text-galaxy-color bag-empty">{t.empty}</p>
                )}
              </div>
            </DiscreteScrollBox>
          </section>

          {/* Common Items Panel */}
          <section className="bag-b-col bag-b-col--common">
            <div className="bag-b-col-head">
              <div className="bag-b-title-group">
                <h2 className="text-ocean-color bag-b-col-title">⚔️ {t.commonTitle}</h2>
                <span className="bag-b-count">{filteredCommon.length}</span>
              </div>

              <div className="bag-sort-bar" role="group" aria-label={i18n.ui.sortCommonItems}>
                <button
                  type="button"
                  onClick={() => setCommonSort('alpha')}
                  title={i18n.ui.sortAlpha}
                  aria-label={i18n.ui.sortAlpha}
                  className={`bag-icon-btn bag-icon-btn--sm ${commonSort === 'alpha' ? 'is-active' : ''}`}
                >
                  <SortAlphaIcon />
                </button>
                <button
                  type="button"
                  onClick={() => setCommonSort('player')}
                  title={i18n.ui.sortPlayerMulti}
                  aria-label={i18n.ui.sortPlayer}
                  className={`bag-icon-btn bag-icon-btn--sm ${commonSort === 'player' ? 'is-active' : ''}`}
                >
                  <SortPlayerIcon />
                </button>
              </div>
            </div>

            <DiscreteScrollBox variant="common">
              <div className="bag-v2-slot-grid">
                {filteredCommon.map((row) => (
                  <div
                    key={row.key}
                    className="bag-v2-item bag-v2-item--slot"
                    title={`${formatQty(row.quantity)}× ${row.name}`}
                  >
                    <span className="bag-v2-qty-badge">{formatQty(row.quantity)}×</span>
                    <div className="bag-v2-item-main">
                      <span className="bag-v2-item-name">{truncateItemLabel(row.name)}</span>
                    </div>
                    <OwnerAvatars owners={row.owners} />
                  </div>
                ))}
                {filteredCommon.length === 0 && (
                  <p className="text-galaxy-color bag-empty">{t.empty}</p>
                )}
              </div>
            </DiscreteScrollBox>
          </section>
        </div>
      </div>

      {selectedMagic && (
        <MagicItemModal item={selectedMagic} onClose={() => setSelectedMagic(null)} />
      )}
    </div>
  )
}
