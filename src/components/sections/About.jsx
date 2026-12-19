import { FaDownload } from 'react-icons/fa6'

import Section from '../Section.jsx'
import { useI18n } from '../../lib/i18n.jsx'
import { richText, useSectionText } from '../../lib/sectionTexts.jsx'

/** Divide il testo in paragrafi sulle righe vuote. */
function toParagraphs(text) {
  return String(text)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
}

/**
 * Righe della scheda "Chi sono".
 *
 * Nessun contatto qui: e-mail e social compaiono solo nella sezione Contatti,
 * altrimenti lo stesso invito a scrivere si ripete in due punti della pagina.
 */
function quickFacts(profile, t) {
  const rows = []

  if (profile.stato) rows.push({ label: t.about.position, value: profile.stato })
  if (profile.localita) rows.push({ label: t.about.where, value: profile.localita })
  if (profile.lingue.length) {
    rows.push({
      label: t.about.languages,
      value: profile.lingue
        .map((lingua) => (lingua.livello ? `${lingua.nome} · ${lingua.livello}` : lingua.nome))
        .join(', '),
    })
  }
  if (profile.disponibile) rows.push({ label: t.about.availability, value: t.about.availableValue })

  return rows
}

/** Sezione biografica: racconto a sinistra, dettagli rapidi a destra. */
export default function About({ num, profile }) {
  const { t } = useI18n()
  const text = useSectionText('chi-sono')
  const paragraphs = toParagraphs(profile.bio)
  const facts = quickFacts(profile, t)

  return (
    <Section id="chi-sono" num={num} kicker={text.etichetta} title={richText(text.titolo)}>
      <div className="about">
        <div className="about__bio" data-reveal>
          {paragraphs.length ? (
            paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p className="empty-note">
              {t.about.bioEmptyBefore}
              <code>bio</code>
              {t.about.bioEmptyAfter}
            </p>
          )}
        </div>

        {/*
          * La colonna compare solo se ha qualcosa da dire: senza dati resta un
          * riquadro vuoto, che e' peggio di una sezione a una colonna.
          */}
        {facts.length || profile.cvUrl ? (
          <div data-reveal>
            <dl className="facts">
              {facts.map((row) => (
                <div className="facts__row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}

              {profile.cvUrl ? (
                <div className="facts__row">
                  <dt>{t.about.cv}</dt>
                  <dd>
                    <a href={profile.cvUrl} target="_blank" rel="noopener noreferrer">
                      <FaDownload aria-hidden="true" style={{ marginRight: 6 }} />
                      {t.about.downloadPdf}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}
      </div>
    </Section>
  )
}
