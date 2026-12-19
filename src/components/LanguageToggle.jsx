import { useI18n } from '../lib/i18n.jsx'

/**
 * Selettore della lingua: un semplice comando di testo nello stile delle
 * etichette del sito (monospazio, maiuscolo, senza bordo né sfondo).
 *
 * Mostra la lingua in cui si passa: "EN" quando il sito è in italiano, "IT"
 * quando è in inglese.
 */
export default function LanguageToggle({ variant = 'bar' }) {
  const { lang, setLang, t } = useI18n()
  const isEn = lang === 'en'
  const label = t.language.toggle

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setLang(isEn ? 'it' : 'en')}
      className={variant === 'rail' ? 'lang-toggle lang-toggle--rail' : 'lang-toggle'}
    >
      {isEn ? 'IT' : 'EN'}
    </button>
  )
}
