import { useCallback, useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import { pt } from '../i18n/pt'
import {
  fetchPartyNotes,
  pushPartyNotes,
  uploadPartyNoteImage,
  type DiaryPage,
  type PartyNotesDoc,
} from '../lib/party-storage'
import {
  BackArrowIcon,
  DiscreteScrollBox,
  LanternEyeIcon,
  PlusIcon,
  TrashIcon,
} from './ui'
import { PsychedelicWizard } from './PsychedelicWizard'

interface NotesPageProps {
  onBack: () => void
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'offline'

const SAVE_DEBOUNCE_MS = 1000
const POLL_MS = 3500

const INVISIBLE_INK_SECRETS = [
  '🔮 SEGREDO DO MESTRE (Tinta Invisível): "O Elemental do Tempo deixou fragmentos sob a Caixa do Boi Feroz..."',
  '🕯️ INSCRIÇÃO OCULTA: "Nem todas as elfas perdidas estão no plano material — procurem onde a fumaça da erva aponta."',
  '👁️ RUNA ANTIGA: "Gwaeron sussurra que o próximo descanso longo exigirá mais do que hidromel."',
]

function emptyDoc(): PartyNotesDoc {
  return { v: 2, pages: [], updatedAt: '' }
}

function makePage(title: string): DiaryPage {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title,
    html: '',
    createdAt: now,
    updatedAt: now,
    updatedBy: 'player',
  }
}

/* --- Community CC0 DCSS-Style Sleepy Pixel Pseudodragon + Flickering Tavern Candle --- */
function PixelPseudodragon({
  awake,
  onPoke,
}: {
  awake: boolean
  onPoke: () => void
}) {
  return (
    <button
      type="button"
      onClick={onPoke}
      className={`pseudodragon-pet ${awake ? 'is-awake' : ''}`}
      title="Pseudodragão do Grimório (Clique para acordar!)"
    >
      <svg viewBox="0 0 28 20" width="38" height="28" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="8" y="3" width="6" height="5" fill="#9d174d" />
        <rect x="10" y="2" width="4" height="3" fill="#db2777" />
        <rect x="5" y="8" width="14" height="7" fill="#be123c" />
        <rect x="3" y="12" width="18" height="4" fill="#e11d48" />
        <rect x="21" y="10" width="4" height="3" fill="#be123c" />
        <rect x="24" y="8" width="3" height="3" fill="#f43f5e" />
        <rect x="14" y="5" width="6" height="6" fill="#e11d48" />
        <rect x="13" y="3" width="2" height="2" fill="#fde047" />
        <rect x="17" y="3" width="2" height="2" fill="#fde047" />
        {awake ? (
          <rect x="17" y="7" width="2" height="2" fill="#fef08a" />
        ) : (
          <rect x="17" y="8" width="2" height="1" fill="#111" />
        )}
        {awake && (
          <>
            <rect x="21" y="6" width="3" height="3" fill="#f97316" />
            <rect x="23" y="5" width="3" height="2" fill="#fde047" />
            <rect x="25" y="6" width="2" height="2" fill="#fff" />
          </>
        )}
        {!awake && (
          <text x="19" y="5" fill="#55f7ff" fontSize="5">
            zZ
          </text>
        )}
      </svg>
    </button>
  )
}

function TavernCandleSvg() {
  return (
    <svg
      viewBox="0 0 16 20"
      width="20"
      height="24"
      className="notes-candle-svg"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g className="notes-candle-flame">
        <rect x="7" y="1" width="2" height="2" fill="#ffffff" />
        <rect x="6" y="3" width="4" height="3" fill="#ffe066" />
        <rect x="5" y="4" width="6" height="3" fill="#ff7700" />
      </g>
      <rect x="7" y="7" width="2" height="1" fill="#222" />
      <rect x="5" y="8" width="6" height="9" fill="#fef3c7" />
      <rect x="4" y="10" width="1" height="4" fill="#fde68a" />
      <rect x="3" y="17" width="10" height="2" fill="#b45309" />
    </svg>
  )
}

export function NotesPage({ onBack }: NotesPageProps) {
  const t = pt.partyNotes
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [ready, setReady] = useState(false)
  const [doc, setDoc] = useState<PartyNotesDoc | null>(null)
  const [activePageId, setActivePageId] = useState<string | null>(null)
  const [revealLantern, setRevealLantern] = useState(false)
  const [dragonAwake, setDragonAwake] = useState(false)

  const docRef = useRef<PartyNotesDoc | null>(null)
  const activePageIdRef = useRef<string | null>(null)
  const remoteUpdatedAtRef = useRef('')
  const dirtyRef = useRef(false)
  const applyingRef = useRef(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  activePageIdRef.current = activePageId

  useEffect(() => {
    docRef.current = doc
  }, [doc])

  const persist = useCallback(async () => {
    setStatus('saving')
    const current = docRef.current ?? emptyDoc()
    const saved = await pushPartyNotes(current.pages, 'player')
    if (!saved) {
      setStatus('error')
      return
    }
    remoteUpdatedAtRef.current = saved.updatedAt
    dirtyRef.current = false
    setStatus('saved')
  }, [])

  const scheduleSave = useCallback(() => {
    dirtyRef.current = true
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      void persist()
    }, SAVE_DEBOUNCE_MS)
  }, [persist])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'notes-link' },
      }),
      Image.configure({
        HTMLAttributes: { class: 'notes-image' },
      }),
      Placeholder.configure({
        placeholder: t.placeholder,
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'notes-prose',
      },
    },
    onUpdate: ({ editor: current }) => {
      if (applyingRef.current) return
      const id = activePageIdRef.current
      if (!id) return
      const html = current.getHTML()
      setDoc((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          pages: prev.pages.map((p) => (p.id === id ? { ...p, html } : p)),
        }
      })
      scheduleSave()
    },
    onBlur: () => {
      if (!dirtyRef.current) return
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      void persist()
    },
  })

  useEffect(() => {
    if (!editor) return
    let cancelled = false

    void (async () => {
      const { doc: remote, available } = await fetchPartyNotes()
      if (cancelled) return
      if (!available || !remote) {
        setStatus('offline')
        setReady(true)
        return
      }
      remoteUpdatedAtRef.current = remote.updatedAt
      const first = remote.pages[0] ?? null
      setDoc(remote)
      setActivePageId(first?.id ?? null)
      applyingRef.current = true
      editor.commands.setContent(first?.html ?? '', { emitUpdate: false })
      applyingRef.current = false
      setReady(true)
      setStatus('saved')
    })()

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      cancelled = true
      window.removeEventListener('beforeunload', onBeforeUnload)
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [editor])

  useEffect(() => {
    if (!editor) return
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      if (dirtyRef.current) return

      void fetchPartyNotes().then(({ doc: remote, available }) => {
        if (!available || !remote) return
        if (!remote.updatedAt || remote.updatedAt === remoteUpdatedAtRef.current) return
        remoteUpdatedAtRef.current = remote.updatedAt
        const currentId = activePageIdRef.current
        const nextId = remote.pages.some((p) => p.id === currentId)
          ? currentId
          : (remote.pages[0]?.id ?? null)
        const page = nextId ? remote.pages.find((p) => p.id === nextId) : undefined
        applyingRef.current = true
        setDoc(remote)
        setActivePageId(nextId)
        editor.commands.setContent(page?.html ?? '', { emitUpdate: false })
        applyingRef.current = false
        setStatus('saved')
      })
    }, POLL_MS)

    return () => window.clearInterval(timer)
  }, [editor])

  async function handleImagePick(file: File | undefined) {
    if (!file || !editor) return
    const url = await uploadPartyNoteImage(file)
    if (!url) {
      setStatus('error')
      return
    }
    editor.chain().focus().setImage({ src: url }).run()
  }

  function promptLink() {
    if (!editor) return
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt(t.linkPrompt, previous ?? 'https://')
    if (url === null) return
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  function openPage(id: string) {
    const page = docRef.current?.pages.find((p) => p.id === id) ?? null
    setActivePageId(id)
    if (editor) {
      applyingRef.current = true
      editor.commands.setContent(page?.html ?? '', { emitUpdate: false })
      applyingRef.current = false
    }
  }

  function addPage() {
    const n = (docRef.current?.pages.length ?? 0) + 1
    const page = makePage(`Página ${n}`)
    setDoc((prev) => ({ v: 2, pages: [...(prev?.pages ?? []), page], updatedAt: prev?.updatedAt ?? '' }))
    setActivePageId(page.id)
    if (editor) {
      applyingRef.current = true
      editor.commands.setContent('', { emitUpdate: false })
      applyingRef.current = false
      editor.chain().focus().run()
    }
    scheduleSave()
  }

  function deletePage(id: string) {
    if (!window.confirm(t.deletePageConfirm)) return
    const prev = docRef.current ?? emptyDoc()
    const remaining = prev.pages.filter((p) => p.id !== id)
    setDoc((d) => (d ? { ...d, pages: remaining } : d))
    if (id === activePageIdRef.current) {
      const next = remaining[remaining.length - 1] ?? null
      setActivePageId(next?.id ?? null)
      if (editor) {
        applyingRef.current = true
        editor.commands.setContent(next?.html ?? '', { emitUpdate: false })
        applyingRef.current = false
      }
    }
    scheduleSave()
  }

  function renameActivePage(title: string) {
    const id = activePageIdRef.current
    if (!id) return
    setDoc((prev) =>
      prev
        ? {
            ...prev,
            pages: prev.pages.map((p) => (p.id === id ? { ...p, title } : p)),
          }
        : prev,
    )
    scheduleSave()
  }

  function pokeDragon() {
    setDragonAwake(true)
    setTimeout(() => setDragonAwake(false), 1800)
  }

  const activePage = doc?.pages.find((p) => p.id === activePageId) ?? null
  const pages = doc?.pages ?? []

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
    <div
      className={`app-shell party-page bag-page bag-page--B notes-page-v2 notes-page--A ${
        revealLantern ? 'is-lantern-revealed' : ''
      }`}
    >
      <PsychedelicWizard mode="notes" />

      {/* Unified Bento Header */}
      <header className="bag-header-v2">
        <div className="bag-header-brand">
          <img src="/sprites/magic-scroll.png" alt="" className="bag-header-sprite" />
          <h1 className="snes-container-title has-ocean-underline bag-v2-title">
            {t.title}
          </h1>
          <TavernCandleSvg />
          <PixelPseudodragon awake={dragonAwake} onPoke={pokeDragon} />
        </div>

        <div className="bag-header-actions">
          <button
            type="button"
            onClick={() => setRevealLantern((v) => !v)}
            className={`bag-icon-btn ${revealLantern ? 'is-active' : ''}`}
            title="Lanterna da Revelação (Revelar Tinta Invisível do Mestre)"
            aria-label="Lanterna da Revelação"
          >
            <LanternEyeIcon />
          </button>
          {statusLabel && (
            <span className="text-galaxy-color party-sync-status" role="status">
              {statusLabel}
            </span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="bag-icon-btn bag-icon-btn--danger"
            title={pt.partyShared.back}
            aria-label={pt.partyShared.back}
          >
            <BackArrowIcon />
          </button>
        </div>
      </header>

      {revealLantern && (
        <div className="notes-invisible-ink-banner" role="status">
          <span>
            {INVISIBLE_INK_SECRETS[(pages.findIndex((p) => p.id === activePageId) + 1) % INVISIBLE_INK_SECRETS.length]}
          </span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          void handleImagePick(file)
        }}
      />

      {/* DESIGN A: Bento Grimoire Split (Left Chapters + Right Full-Height Editor) */}
      <div className="notes-bento-a">
        <aside className="bag-b-col bag-b-col--boi notes-chapters-col">
          <div className="bag-b-col-head">
            <div className="bag-b-title-group">
              <h2 className="text-sunshine-color bag-b-col-title">📜 CAPÍTULOS</h2>
              <span className="bag-b-count">{pages.length}</span>
            </div>
            <button
              type="button"
              onClick={addPage}
              className="bag-icon-btn bag-icon-btn--amber bag-icon-btn--sm"
              title={t.newPage}
              aria-label={t.newPage}
            >
              <PlusIcon />
            </button>
          </div>

          <DiscreteScrollBox variant="boi">
            <div className="bag-v2-list">
              {pages.map((page, idx) => (
                <div
                  key={page.id}
                  className={`bag-v2-item bag-v2-item--boi ${
                    page.id === activePageId ? 'notes-chapter-item--active' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="bag-v2-item-btn"
                    onClick={() => openPage(page.id)}
                  >
                    <span className="bag-v2-qty-badge bag-v2-qty-badge--amber">
                      #{idx + 1}
                    </span>
                    <div className="bag-v2-item-main">
                      <span className="bag-v2-item-name">{page.title || '…'}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="bag-icon-btn bag-icon-btn--danger bag-icon-btn--sm"
                    onClick={() => deletePage(page.id)}
                    title={t.deletePage}
                    aria-label={t.deletePage}
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
          </DiscreteScrollBox>
        </aside>

        <section className={`bag-b-col bag-b-col--common notes-editor-col ${ready ? '' : 'notes-editor-loading'}`}>
          <div className="bag-b-col-head notes-editor-head">
            <input
              type="text"
              value={activePage?.title ?? ''}
              onChange={(e) => renameActivePage(e.target.value)}
              placeholder={t.pageTitlePlaceholder}
              className="notes-bento-title-input"
              disabled={!activePage}
            />
            <div className="notes-toolbar-v2" role="toolbar" aria-label={t.toolbarLabel}>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('bold') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBold().run()}
                disabled={!editor}
                title={t.tools.bold}
              >
                B
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('italic') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                disabled={!editor}
                title={t.tools.italic}
              >
                I
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('underline') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                disabled={!editor}
                title={t.tools.underline}
              >
                U
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                disabled={!editor}
                title={t.tools.heading}
              >
                H2
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('bulletList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                disabled={!editor}
                title={t.tools.list}
              >
                •
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('orderedList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                disabled={!editor}
                title={t.tools.ordered}
              >
                1.
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('blockquote') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                disabled={!editor}
                title={t.tools.quote}
              >
                ❝
              </button>
              <button
                type="button"
                className={`bag-icon-btn bag-icon-btn--sm ${editor?.isActive('link') ? 'is-active' : ''}`}
                onClick={promptLink}
                disabled={!editor}
                title={t.tools.link}
              >
                🔗
              </button>
              <button
                type="button"
                className="bag-icon-btn bag-icon-btn--sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={!editor}
                title={t.tools.image}
              >
                🖼️
              </button>
              <button
                type="button"
                className="bag-icon-btn bag-icon-btn--sm"
                onClick={() => editor?.chain().focus().undo().run()}
                disabled={!editor?.can().undo()}
                title={t.tools.undo}
              >
                ↶
              </button>
              <button
                type="button"
                className="bag-icon-btn bag-icon-btn--sm"
                onClick={() => editor?.chain().focus().redo().run()}
                disabled={!editor?.can().redo()}
                title={t.tools.redo}
              >
                ↷
              </button>
            </div>
          </div>

          <DiscreteScrollBox variant="common">
            <div className="notes-bento-surface">
              <EditorContent editor={editor} className="notes-editor-scroll" />
              {!activePage && (
                <div className="notes-empty-hint">
                  <p>{t.emptyPages}</p>
                </div>
              )}
            </div>
          </DiscreteScrollBox>
        </section>
      </div>
    </div>
  )
}
