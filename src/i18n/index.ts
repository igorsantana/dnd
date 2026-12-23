import { useSyncExternalStore } from 'react'
import { enDict } from './en'
import { ptDict } from './pt'
import type { Dict } from './types'

export type Lang = 'pt' | 'en'

const STORAGE_KEY = 'dnd-lang'
const DICTS: Record<Lang, Dict> = { pt: ptDict, en: enDict }

function readStoredLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'pt' || stored === 'en') return stored
  } catch {
    /* storage unavailable */
  }
  return 'pt'
}

let current: Lang = readStoredLang()
const listeners = new Set<() => void>()

if (typeof document !== 'undefined') {
  document.documentElement.lang = current === 'pt' ? 'pt-BR' : 'en'
}

export function getLang(): Lang {
  return current
}

export function setLang(next: Lang): void {
  if (next === current) return
  current = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* storage unavailable */
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'pt' ? 'pt-BR' : 'en'
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Subscribes the calling component to language changes (re-renders on switch). */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, getLang)
}

/**
 * UI dictionary for the active language. Read it during render (never cache at module level):
 * `i18n.admin.title`. The root component subscribes with `useLang`, so a switch re-renders the tree.
 */
export const i18n: Dict = new Proxy({} as Dict, {
  get: (_target, key: string) => DICTS[current][key as keyof Dict],
})

/** Inline pt/en pair for strings that live in data files instead of the dictionary. */
export function pick(pt: string, en: string): string {
  return current === 'en' ? en : pt
}

/** BCP-47 locale for number/date formatting and sorting. */
export function locale(): string {
  return current === 'en' ? 'en-US' : 'pt-BR'
}
