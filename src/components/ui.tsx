import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useSnesAccent } from '../contexts/SnesAccentContext'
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
      title="Remover"
      aria-label="Remover"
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

export function CompactSheetItem({
  title,
  meta,
  detail,
  onEdit,
  onRemove,
}: {
  title: string
  meta?: string
  detail?: string
  onEdit: () => void
  onRemove: () => void
}) {
  return (
    <div className="bag-v2-item">
      <button
        type="button"
        className="bag-v2-item-btn"
        onClick={onEdit}
        title={[title, meta, detail].filter(Boolean).join(' — ')}
      >
        <div className="bag-v2-item-main" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <span className="bag-v2-item-name">{title || 'Novo item'}</span>
          {meta && <span className="bag-v2-item-note">{meta}</span>}
        </div>
      </button>
      <RemoveButton onClick={onRemove} />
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

/** Read-only stat box matching EditableValue / spellcasting fields. */
export function StatDisplay({
  label,
  value,
  detail,
  className,
}: {
  label: string
  value: string
  detail?: string
  className?: string
}) {
  return (
    <div className={`stat-display ${className ?? ''}`}>
      <span className="sheet-label">{label}</span>
      <span className="editable-value-text">{value.trim() || '—'}</span>
      {detail && <p className="text-galaxy-color feature-detail">{detail}</p>}
    </div>
  )
}
