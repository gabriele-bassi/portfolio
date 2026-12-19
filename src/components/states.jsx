import { useEffect } from 'react'
import { FaCircleExclamation, FaRotateRight } from 'react-icons/fa6'

import { DIRECTUS_URL, isMixedContent } from '../lib/directus.js'
import { useConnectionDiagnostics } from '../hooks/useContent.js'
import { useI18n } from '../lib/i18n.jsx'

/** Skeleton della prima schermata: ricalca il hero per non far saltare il layout. */
export function BootSkeleton() {
  const { t } = useI18n()

  return (
    <div className="container">
      <div className="boot" aria-busy="true" aria-live="polite">
        <span className="sr-only">{t.states.bootLoading}</span>
        <span className="skeleton boot__avatar" />
        <span className="skeleton boot__name" />
        <span className="skeleton boot__line boot__lead" />
        <span className="skeleton boot__line boot__meta" />
        <span className="skeleton boot__line boot__chips" />
      </div>
    </div>
  )
}

function healthLabel(value, t) {
  return t.states.health[value] || value
}

/** Suggerimenti mirati in base all'esito delle sonde. */
function buildHints(report, t) {
  const hints = []
  const serverReachable = report.health === 'ok' || report.health === 'FORBIDDEN'

  if (isMixedContent()) {
    hints.push(t.states.hints.mixedContent)
  }

  if (report.health === 'unreachable' || report.health === 'NETWORK') {
    hints.push(t.states.hints.unreachable(DIRECTUS_URL))
  }

  if (serverReachable && (report.profilo === 'forbidden' || report.profilo === 'FORBIDDEN')) {
    hints.push(t.states.hints.forbidden)
  }

  if (report.profilo === 'not-found') {
    hints.push(t.states.hints.notFound)
  }

  if (!hints.length) {
    hints.push(t.states.hints.generic)
  }

  return hints
}

/** Errore bloccante, mostrato solo quando il fallback è disattivato. */
export function ErrorState({ error, onRetry }) {
  const { status, data: report } = useConnectionDiagnostics({ enabled: true })
  const { t } = useI18n()
  const hints = report ? buildHints(report, t) : []

  return (
    <div className="section">
      <div className="container">
        <div className="alert alert--error">
          <div className="alert__head">
            <FaCircleExclamation className="alert__icon" aria-hidden="true" />
            <div>
              <h1 className="alert__title">{t.states.errorTitle}</h1>
              <p className="alert__text">{error?.message || t.states.errorUnknown}</p>
            </div>
          </div>

          {error?.url ? <p className="alert__url">{error.url}</p> : null}

          <dl className="diagnostics">
            <div className="diagnostics__row">
              <dt>{t.states.endpoint}</dt>
              <dd>{DIRECTUS_URL}</dd>
            </div>
            <div className="diagnostics__row">
              <dt>{t.states.server}</dt>
              <dd>
                {status === 'loading' ? t.states.checking : healthLabel(report?.health, t)}
              </dd>
            </div>
            <div className="diagnostics__row">
              <dt>{t.states.profileCollection}</dt>
              <dd>
                {status === 'loading' ? t.states.checking : healthLabel(report?.profilo, t)}
              </dd>
            </div>
          </dl>

          <ul className="alert__hints">
            {hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>

          <div className="alert__actions">
            <button type="button" className="btn btn--primary" onClick={onRetry}>
              <FaRotateRight aria-hidden="true" />
              {t.states.retry}
            </button>
            <span className="alert__note">
              {t.states.fallbackDisabled} (<code>VITE_ENABLE_FALLBACK=false</code>).
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Schermata di manutenzione: il CMS non risponde.
 *
 * Prende tutta la pagina, e non un avviso in cima, perché in questo stato non
 * c'è niente di cui fidarsi: la navigazione punterebbe a sezioni che non
 * esistono e il piè di pagina parlerebbe di un sito che non c'è. Meglio una
 * pagina sola, che dice una cosa vera.
 *
 * Il grafico è disegnato con i fogli di stile, non con un'immagine: le
 * immagini di questo sito le serve Directus, quindi proprio quando serve non
 * sarebbero disponibili.
 *
 * Un tentativo automatico ogni mezzo minuto: se il CMS torna su, la pagina si
 * riprende da sola anche con il visitatore fermo qui. Durante il tentativo la
 * risorsa resta in `loading` conservando l'ultimo esito, quindi la schermata
 * non lampeggia.
 *
 * La schermata non spiega e non chiede niente: nessun pulsante, nessuna nota
 * sull'indirizzo, nessuna frase sulle riprove. Chi legge deve solo capire che
 * il sito non e' perso, e il radar lo dice da solo.
 */
export function Maintenance({ onRetry, ogniMs = 30000 }) {
  const { t } = useI18n()

  useEffect(() => {
    const id = setInterval(onRetry, ogniMs)
    return () => clearInterval(id)
  }, [onRetry, ogniMs])

  return (
    <div className="maint">
      <div className="maint__panel">
        <div className="maint__radar" aria-hidden="true">
          <span className="maint__griglia" />
          <span className="maint__spazzata" />
          <span className="maint__punto" />
        </div>

        <span className="maint__label">{t.states.maintenance.label}</span>

        <h1 className="maint__title">
          {t.states.maintenance.titleBefore} <em>{t.states.maintenance.titleEm}</em>
        </h1>
      </div>
    </div>
  )
}

/** Il CMS risponde ma il singleton `profilo` è vuoto. */
export function EmptyProfile({ onRetry }) {
  const { t } = useI18n()

  return (
    <div className="section">
      <div className="container">
        <div className="alert alert--error">
          <div className="alert__head">
            <FaCircleExclamation className="alert__icon" aria-hidden="true" />
            <div>
              <h1 className="alert__title">{t.states.emptyProfileTitle}</h1>
              <p className="alert__text">
                {t.states.emptyProfileTextBefore}
                <code>profilo</code>
                {t.states.emptyProfileTextAfter}
              </p>
            </div>
          </div>
          <div className="alert__actions">
            <button type="button" className="btn btn--primary" onClick={onRetry}>
              <FaRotateRight aria-hidden="true" />
              {t.states.reload}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
