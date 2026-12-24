import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useSnesAccent } from '../contexts/SnesAccentContext'
import { i18n } from '../i18n'
import {
  snesButtonClass,
  snesCheckboxGroupClass,
  snesCheckboxItemClass,
  snesTextClass,
  snesTitleClass,
  type SnesColor,
} from '../lib/snes'

export type DiscreteScrollVariant =
  | 'boi'
  | 'magic'
  | 'common'
  | 'ocean'
  | 'phantom'
  | 'sunshine'
  | 'ember'
  | 'nature'
  | 'galaxy'

export function DiscreteScrollBox({
  variant = 'galaxy',
  className,
  children,
}: {
  variant?: DiscreteScrollVariant
  className?: string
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
    <div className={`bag-b-scroll-wrap bag-b-scroll-wrap--${variant} ${className ?? ''}`}>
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

/* --- Shared 8-Bit Pixel Art Icons --- */

export function TrashIcon({ className }: { className?: string }) {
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

export function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="11" y="2" width="3" height="3" />
      <rect x="9" y="4" width="3" height="3" />
      <rect x="7" y="6" width="3" height="3" />
      <rect x="5" y="8" width="3" height="3" />
      <rect x="3" y="10" width="3" height="3" />
      <rect x="2" y="12" width="3" height="2" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="2" width="2" height="12" />
      <rect x="2" y="7" width="12" height="2" />
    </svg>
  )
}

export function CheckIcon() {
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

export function BackArrowIcon() {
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

export function SaveDiskIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="2" width="10" height="12" />
      <rect x="12" y="4" width="2" height="10" />
      <rect x="5" y="2" width="5" height="4" fill="#000" />
      <rect x="8" y="3" width="1" height="2" fill="currentColor" />
      <rect x="4" y="9" width="8" height="4" fill="#000" />
    </svg>
  )
}

export function SyncPixelIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="4" y="2" width="7" height="2" />
      <rect x="11" y="1" width="2" height="4" />
      <rect x="2" y="4" width="2" height="4" />
      <rect x="12" y="8" width="2" height="4" />
      <rect x="5" y="12" width="7" height="2" />
      <rect x="3" y="11" width="2" height="4" />
    </svg>
  )
}

export function DownloadPixelIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="2" width="2" height="7" />
      <rect x="4" y="7" width="8" height="2" />
      <rect x="6" y="9" width="4" height="2" />
      <rect x="2" y="12" width="12" height="2" />
    </svg>
  )
}

export function LevelUpArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="7" y="2" width="2" height="2" />
      <rect x="5" y="4" width="6" height="2" />
      <rect x="3" y="6" width="10" height="2" />
      <rect x="6" y="8" width="4" height="6" />
    </svg>
  )
}

export function DiceD20Icon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" className={className} aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="6" y="1" width="4" height="1" />
      <rect x="4" y="2" width="8" height="1" />
      <rect x="2" y="3" width="12" height="2" />
      <rect x="1" y="5" width="14" height="6" />
      <rect x="2" y="11" width="12" height="2" />
      <rect x="4" y="13" width="8" height="1" />
      <rect x="6" y="14" width="4" height="1" />
      <rect x="5" y="6" width="6" height="4" fill="#000" />
      <rect x="7" y="7" width="2" height="2" fill="currentColor" />
    </svg>
  )
}

export function LanternEyeIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="6" y="1" width="4" height="2" />
      <rect x="4" y="3" width="8" height="2" />
      <rect x="3" y="5" width="10" height="6" />
      <rect x="5" y="6" width="6" height="4" fill="#000" />
      <rect x="7" y="7" width="2" height="2" fill="#55f7ff" />
      <rect x="4" y="11" width="8" height="2" />
      <rect x="5" y="13" width="6" height="2" />
    </svg>
  )
}

export function KeyEnterIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <rect x="2" y="5" width="5" height="6" />
      <rect x="4" y="7" width="2" height="2" fill="#000" />
      <rect x="7" y="7" width="7" height="2" />
      <rect x="10" y="9" width="2" height="2" />
      <rect x="12" y="9" width="2" height="3" />
    </svg>
  )
}

interface SectionTitleProps {
  children: React.ReactNode
  color?: SnesColor
}

export function SectionTitle({ children, color }: SectionTitleProps) {
  const accent = useSnesAccent()
  return <h2 className={`${snesTitleClass(color ?? accent)} sheet-section-title`}>{children}</h2>
}

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  className?: string
  readOnly?: boolean
}

export function Field({ label, value, onChange, placeholder, type = 'text', className, readOnly }: FieldProps) {
  const id = useId()

  return (
    <div className={`sheet-field ${className ?? ''}`}>
      <label className="sheet-label" htmlFor={id}>
        {label}
      </label>
      <div className="snes-input">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
        />
      </div>
    </div>
  )
}

interface TextAreaProps {
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
  placeholder?: string
}

export function TextArea({ label, value, onChange, rows = 3, placeholder }: TextAreaProps) {
  const id = useId()

  return (
    <div className="sheet-field">
      <label className="sheet-label" htmlFor={id}>
        {label}
      </label>
      <div className="snes-input">
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
        />
      </div>
    </div>
  )
}

interface CheckboxFieldProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function CheckboxField({ label, checked, onChange, className }: CheckboxFieldProps) {
  const accent = useSnesAccent()
  const id = useId()

  return (
    <div className={`sheet-field ${className ?? ''}`}>
      <div className={snesCheckboxGroupClass(accent)}>
        <label className={snesCheckboxItemClass(accent)}>
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className="snes-checkbox__item__content">{label}</span>
        </label>
      </div>
    </div>
  )
}

interface AddButtonProps {
  onClick: () => void
  label: string
}

export function AddButton({ onClick, label }: AddButtonProps) {
  const accent = useSnesAccent()

  return (
    <button
      type="button"
      onClick={onClick}
      className={`bag-icon-btn bag-icon-btn--sm ${snesTextClass(accent)}`}
      title={label}
      aria-label={label}
    >
      <PlusIcon />
    </button>
  )
}

interface RemoveButtonProps {
  onClick: () => void
}

export function RemoveButton({ onClick }: RemoveButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
      title={i18n.ui.remove}
      aria-label={i18n.ui.remove}
    >
      <TrashIcon />
    </button>
  )
}

export function Divider() {
  return <hr className="app-divider" />
}

interface PrimaryButtonProps {
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
  color?: SnesColor
  children: React.ReactNode
}

export function PrimaryButton({
  onClick,
  type = 'button',
  disabled,
  className,
  color,
  children,
}: PrimaryButtonProps) {
  const accent = useSnesAccent()

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${snesButtonClass(color ?? accent)} sheet-primary-btn ${className ?? ''}`}
    >
      {children}
    </button>
  )
}

interface SheetRowProps {
  children: React.ReactNode
  onRemove: () => void
}

export function SheetRow({ children, onRemove }: SheetRowProps) {
  return (
    <div className="sheet-row">
      <div className="sheet-row-fields">{children}</div>
      <div className="sheet-row-action">
        <RemoveButton onClick={onRemove} />
      </div>
    </div>
  )
}

export function PixelScrollList({
  count: _count,
  children,
  className,
}: {
  count: number
  children: React.ReactNode
  className?: string
  overflowAfter?: number
}) {
  return (
    <DiscreteScrollBox variant="galaxy" className={className}>
      <div className="pixel-scroll-list">{children}</div>
    </DiscreteScrollBox>
  )
}

/**
 * One-line row that expands in place to show everything (full summary + notes/description).
 * The pencil button opens the editor; the trash button removes the row.
 */
export function CompactSheetItem({
  title,
  badge,
  meta,
  detail,
  emptyTitle,
  accent,
  actions,
  hideChevron,
  badgeTone = 'amber',
  onEdit,
  onRemove,
}: {
  title: string
  /** Small tag before the name (e.g. an attack bonus or a spell level). */
  badge?: string
  badgeTone?: 'amber' | 'level'
  /** Short facts, shown on the line and again (wrapped) when expanded. */
  meta?: string
  /** Longer text (notes / description), only visible when expanded. */
  detail?: string
  emptyTitle?: string
  /** Border takes this SNES color instead of the default. */
  accent?: SnesColor
  /** Extra buttons shown before the edit/remove buttons. */
  actions?: React.ReactNode
  /** Drop the expand chevron (the badge, when present, takes its place). */
  hideChevron?: boolean
  /** Omit both for a read-only row (e.g. racial traits). */
  onEdit?: () => void
  onRemove?: () => void
}) {
  const [open, setOpen] = useState(false)
  const name = title || emptyTitle || i18n.ui.newItem
  const lineText = [meta, detail].filter(Boolean).join(' · ').replace(/\s+/g, ' ')
  const hasBody = Boolean(meta || detail)
  const toggle = () => {
    if (hasBody) setOpen((v) => !v)
  }

  return (
    <div
      className={`bag-v2-item bag-v2-item--compact${open ? ' is-open' : ''}${
        accent ? ` bag-v2-item--accent bag-v2-item--accent-${accent}` : ''
      }`}
    >
      <div className="bag-v2-item-head">
        {/* A div (not a button) so rows still expand inside the disabled read-only fieldset. */}
        <div
          role="button"
          tabIndex={0}
          className="bag-v2-item-btn"
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggle()
            }
          }}
          aria-expanded={hasBody ? open : undefined}
          title={hasBody ? (open ? i18n.ui.hideDetails : i18n.ui.showDetails) : name}
        >
          {badge !== undefined &&
            (badgeTone === 'level' ? (
              <span className="bag-v2-spell-level">
                {badge || '0'}
                <span aria-hidden="true"> · </span>
              </span>
            ) : (
              <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">{badge || '+0'}</span>
            ))}
          {!hideChevron && (
            <span className="bag-v2-chevron" aria-hidden="true" data-empty={hasBody ? undefined : 'true'}>
              <svg viewBox="0 0 8 8" width="8" height="8" shapeRendering="crispEdges" fill="currentColor">
                <rect x="2" y="0" width="2" height="8" />
                <rect x="4" y="2" width="2" height="4" />
              </svg>
            </span>
          )}
          <span className="bag-v2-item-main">
            <span className="bag-v2-item-name">{name}</span>
            {lineText && !open && <span className="bag-v2-item-note">{lineText}</span>}
          </span>
        </div>
        {actions}
        {onEdit && (
          <button
            type="button"
            className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
            onClick={onEdit}
            title={i18n.ui.edit}
            aria-label={i18n.ui.edit}
          >
            <PencilIcon />
          </button>
        )}
        {onRemove && <RemoveButton onClick={onRemove} />}
      </div>
      {open && hasBody && (
        <div className="bag-v2-item-body">
          {meta && <div className="bag-v2-item-body-meta">{meta}</div>}
          {detail && <div className="bag-v2-item-body-text">{detail}</div>}
        </div>
      )}
    </div>
  )
}

interface EditableValueProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  className?: string
}

/** Read-only display that turns into an input when clicked. */
export function EditableValue({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  className,
}: EditableValueProps) {
  const [editing, setEditing] = useState(false)
  const id = useId()

  if (editing) {
    return (
      <div className={`sheet-field ${className ?? ''}`}>
        <label className="sheet-label" htmlFor={id}>
          {label}
        </label>
        <div className="snes-input">
          <input
            id={id}
            type={type}
            value={value}
            autoFocus
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') {
                e.currentTarget.blur()
              }
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <button
      type="button"
      className={`editable-value ${className ?? ''}`}
      onClick={() => setEditing(true)}
    >
      <span className="sheet-label">{label}</span>
      <span className="editable-value-text">{value.trim() || '—'}</span>
    </button>
  )
}

/** Compact select living inside a header `.dnd5e-inline-pill`. */
export function PillSelect({
  value,
  options,
  onChange,
  disabled = false,
  title,
  ariaLabel,
}: {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  disabled?: boolean
  title?: string
  ariaLabel?: string
}) {
  const known = options.some((o) => o.value === value)
  return (
    <select
      className="dnd5e-pill-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
    >
      {!known && <option value={value}>{value || '—'}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

/** Free-text pill input with an inline suggestion list (no modal). */
export function PillTypeahead({
  value,
  options,
  onChange,
  placeholder,
  readOnly = false,
  title,
  ariaLabel,
}: {
  value: string
  options: string[]
  onChange: (value: string) => void
  placeholder?: string
  readOnly?: boolean
  title?: string
  ariaLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const query = value.trim().toLowerCase()
  const matches = (
    query
      ? options.filter((o) => o.toLowerCase().includes(query) && o.toLowerCase() !== query)
      : options
  ).slice(0, 8)
  const showList = open && !readOnly && matches.length > 0

  function pick(option: string) {
    onChange(option)
    setOpen(false)
  }

  return (
    <span className="pill-typeahead">
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        readOnly={readOnly}
        title={title}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={showList}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (!showList) return
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActive((i) => (i + 1) % matches.length)
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((i) => (i - 1 + matches.length) % matches.length)
          } else if (e.key === 'Enter') {
            e.preventDefault()
            pick(matches[active] ?? value)
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
      />
      {showList && (
        <ul className="pill-typeahead-list" role="listbox">
          {matches.map((option, i) => (
            <li
              key={option}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseDown={(e) => {
                e.preventDefault()
                pick(option)
              }}
              onMouseEnter={() => setActive(i)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}

/**
 * Stat box matching EditableValue / spellcasting fields.
 * When `onOverride` is given the value is edited in place (click → input, Enter/blur saves,
 * Esc cancels). Typing nothing or the computed value clears the override.
 */
export function StatDisplay({
  label,
  value,
  detail,
  className,
  computed,
  overridden = false,
  onOverride,
}: {
  label: string
  value: string
  detail?: string
  className?: string
  /** Auto-calculated value, used to detect "back to default". */
  computed?: string
  overridden?: boolean
  onOverride?: (next: string | null) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const cancelledRef = useRef(false)
  const id = useId()
  const editable = Boolean(onOverride)

  function commit() {
    setEditing(false)
    if (cancelledRef.current) {
      cancelledRef.current = false
      return
    }
    const next = draft.trim()
    if (next === value.trim()) return
    onOverride?.(!next || next === computed?.trim() ? null : next)
  }

  return (
    <div className={`stat-display ${className ?? ''}`}>
      <label className="sheet-label" htmlFor={editable ? id : undefined}>
        {label}
      </label>
      {editing ? (
        <input
          id={id}
          className="editable-value-text stat-display-input"
          value={draft}
          autoFocus
          placeholder={computed}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') {
              cancelledRef.current = true
              e.currentTarget.blur()
            }
          }}
        />
      ) : editable ? (
        <button
          id={id}
          type="button"
          className={`editable-value-text stat-display-button${overridden ? ' is-overridden' : ''}`}
          title={overridden ? i18n.ui.editedHint(computed ?? '—') : i18n.ui.clickToEdit}
          onClick={() => {
            setDraft(value)
            setEditing(true)
          }}
        >
          {value.trim() || '—'}
        </button>
      ) : (
        <span className="editable-value-text">{value.trim() || '—'}</span>
      )}
      {detail && <p className="text-galaxy-color feature-detail">{detail}</p>}
    </div>
  )
}
