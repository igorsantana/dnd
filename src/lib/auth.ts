export type AuthRole = 'player' | 'guest' | 'admin'

const SESSION_KEY = 'dnd-auth-role'
const PROFILE_KEY = 'dnd-profile-id'

function envPassword(
  name: 'VITE_PLAYER_PASSWORD' | 'VITE_GUEST_PASSWORD' | 'VITE_ADMIN_PASSWORD',
  fallback: string,
): string {
  const value = import.meta.env[name]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

const PLAYER_PASSWORD = envPassword('VITE_PLAYER_PASSWORD', 'calzone')
const GUEST_PASSWORD = envPassword('VITE_GUEST_PASSWORD', 'calzoneconvidado')
const ADMIN_PASSWORD = envPassword('VITE_ADMIN_PASSWORD', 'calzoneadmin')
const LEGACY_ADMIN_PASSWORD = 'calzoneduplo'

export function getPlayerPassword(): string {
  return PLAYER_PASSWORD
}

export function getGuestPassword(): string {
  return GUEST_PASSWORD
}

export function getAdminPassword(): string {
  return ADMIN_PASSWORD
}

/** Password for the logged-in role, so the API can apply per-role edit rules. */
export function getSessionPassword(): string {
  const role = getSessionRole()
  if (role === 'admin') return ADMIN_PASSWORD
  if (role === 'guest') return GUEST_PASSWORD
  return PLAYER_PASSWORD
}

export function authenticate(password: string): AuthRole | null {
  const value = password.trim()
  if (value === ADMIN_PASSWORD || value === LEGACY_ADMIN_PASSWORD) return 'admin'
  if (value === GUEST_PASSWORD) return 'guest'
  if (value === PLAYER_PASSWORD) return 'player'
  return null
}

export function getSessionRole(): AuthRole | null {
  const role = sessionStorage.getItem(SESSION_KEY)
  if (role === 'player' || role === 'guest' || role === 'admin') return role
  return null
}

export function setSessionRole(role: AuthRole): void {
  sessionStorage.setItem(SESSION_KEY, role)
}

export function getSessionProfile(): string | null {
  return sessionStorage.getItem(PROFILE_KEY)
}

export function setSessionProfile(profileId: string): void {
  sessionStorage.setItem(PROFILE_KEY, profileId)
}

export function clearSessionProfile(): void {
  sessionStorage.removeItem(PROFILE_KEY)
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(PROFILE_KEY)
}
