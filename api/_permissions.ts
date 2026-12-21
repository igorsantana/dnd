import type { ApiAuthRole } from './_auth.js'

type Record_ = { [key: string]: unknown }

/** Nobody but the DM changes these (level-ups and unlocks come from the admin panel). */
const DM_ONLY_FIELDS = ['level', 'classLevels', 'class', 'mechanicsUnlocked'] as const

/** Players need the DM unlock (`mechanicsUnlocked`) to change these. Guests edit freely. */
const MECHANICS_FIELDS = ['subclassIds', 'subclass', 'race', 'background', 'alignment'] as const

/**
 * Re-apply locked fields from the stored record so a stale or tampered save can't change
 * level, name (players) or game mechanics without the DM's unlock.
 */
export function applyEditPermissions<T extends Record_>(
  existing: Record_ | null | undefined,
  incoming: T,
  role: ApiAuthRole,
): T {
  if (role === 'admin') return incoming

  const result: Record_ = { ...incoming }
  if (!existing) {
    delete result.mechanicsUnlocked
    return result as T
  }

  const keep = (key: string) => {
    if (key in existing) result[key] = existing[key]
    else delete result[key]
  }

  DM_ONLY_FIELDS.forEach(keep)

  if (role === 'player') {
    keep('name')
    if (!existing.mechanicsUnlocked) MECHANICS_FIELDS.forEach(keep)
  }

  return result as T
}
