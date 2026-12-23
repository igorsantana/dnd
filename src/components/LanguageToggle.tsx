import { i18n, setLang, useLang, type Lang } from '../i18n'

const OPTIONS: { lang: Lang; label: string; name: string }[] = [
  { lang: 'pt', label: 'PT', name: 'Português (BR)' },
  { lang: 'en', label: 'EN', name: 'English' },
]

/** Always-visible PT-BR / EN switch (login, player sheet and admin panel). */
export function LanguageToggle() {
  const lang = useLang()
  return (
    <div className="lang-toggle" role="group" aria-label={i18n.ui.langSwitchTitle} title={i18n.ui.langSwitchTitle}>
      {OPTIONS.map((option) => (
        <button
          key={option.lang}
          type="button"
          lang={option.lang === 'pt' ? 'pt-BR' : 'en'}
          className={`lang-toggle-btn${lang === option.lang ? ' is-active' : ''}`}
          aria-pressed={lang === option.lang}
          aria-label={option.name}
          onClick={() => setLang(option.lang)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
