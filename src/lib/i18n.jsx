import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Lingua dell'interfaccia: italiano o inglese.
 *
 * La scelta vive solo nel browser (non c'e' un server), viene ricordata in
 * localStorage e al primo accesso segue la lingua del browser. I contenuti del
 * sito arrivano da Directus in due versioni: i campi normali sono l'italiano,
 * i campi `_en` sono l'inglese (vedi `hooks/useContent.js`).
 */

const STORAGE_KEY = 'gb-lang'
export const LANGUAGES = ['it', 'en']

/** Lingua salvata, se valida. */
function storedLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return LANGUAGES.includes(value) ? value : null
  } catch {
    return null
  }
}

/** Lingua del browser: inglese se la preferita comincia per "en", altrimenti italiano. */
export function browserLanguage() {
  if (typeof navigator === 'undefined') return 'it'
  const list = navigator.languages?.length ? navigator.languages : [navigator.language]
  const first = String(list?.[0] ?? '').toLowerCase()
  return first.startsWith('en') ? 'en' : 'it'
}

/** Lingua iniziale: quella scelta in passato, altrimenti quella del browser. */
export function detectLanguage() {
  return storedLanguage() ?? browserLanguage()
}

function persistLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* storage non disponibile: la lingua resta solo in memoria */
  }
}

export const TRANSLATIONS = {
  it: {
    common: {
      skipToContent: 'Salta ai contenuti',
      personFallback: 'profilo',
    },
    nav: {
      top: 'Inizio',
      'chi-sono': 'Chi sono',
      competenze: 'Competenze',
      percorso: 'Percorso',
      progetti: 'Progetti',
      contatti: 'Contatti',
      backToTop: (label) => `Torna all'inizio — ${label}`,
      openMenu: 'Apri il menu',
      closeMenu: 'Chiudi il menu',
      menuLabel: 'Menu di navigazione',
      sectionsLabel: 'Sezioni del sito',
      mainLabel: 'Navigazione principale',
    },
    theme: {
      toLight: 'Passa al tema chiaro',
      toDark: 'Passa al tema scuro',
    },
    language: {
      toggle: 'Passa all’inglese',
      switchTo: 'Lingua',
    },
    hero: {
      nameMissing: 'Nome non impostato',
      portraitAlt: (name) => `Ritratto di ${name}`,
      available: 'Disponibile',
      contactMe: 'Contattami',
      viewProjects: 'Guarda i progetti',
      scroll: 'scorri',
    },
    about: {
      position: 'Posizione',
      where: 'Dove',
      languages: 'Lingue',
      availability: 'Disponibilità',
      availableValue: 'Aperto a nuove opportunità',
      cv: 'Curriculum',
      downloadPdf: 'Scarica il PDF',
      bioEmptyBefore: 'Il campo ',
      bioEmptyAfter: ' è vuoto: compilalo in Directus per far comparire il testo.',
    },
    skills: {
      emptyBefore: 'Il campo ',
      emptyAfter: ' non contiene voci.',
    },
    projects: {
      all: 'Tutti',
      filterLabel: 'Filtra i progetti per categoria',
      untitled: 'Senza titolo',
      details: 'Dettagli',
      code: 'Codice',
      view: 'Vedi',
      missingTitle: 'Collezione progetti da popolare',
      emptyTitle: 'Nessun progetto pubblicato',
      placeholder:
        'La sezione è già collegata a /items/progetti: crea i record in Directus con titolo, descrizione, categoria, anno, cover, stack, repository e url, e compariranno qui con i filtri per categoria.',
    },
    projectDialog: {
      close: 'Chiudi i dettagli',
      imageAlt: (title, index) => `${title} — immagine ${index}`,
      imageLabel: (index, total) => `Immagine ${index} di ${total}`,
      untitled: 'Senza titolo',
      code: 'Codice',
      viewProject: 'Vedi il progetto',
    },
    timeline: {
      missingTitle: 'Collezione esperienze da collegare',
      emptyTitle: 'Nessuna esperienza pubblicata',
      placeholder:
        'Se la collezione non esiste, creala in Directus con i campi ruolo, organizzazione, tipo, inizio, fine, descrizione e competenze. Se esiste già, abilita il permesso Public → Read. Appena ci sono record questa sezione si popola da sola.',
    },
    contact: {
      emailEmptyBefore: 'Il campo ',
      emailEmptyAfter: ' è vuoto in Directus.',
      basedIn: (place) => `Base: ${place}. `,
      replyTime: 'Rispondo di solito entro un giorno lavorativo.',
      socialEmptyBefore: 'Il campo repeater ',
      socialEmptyAfter: ' non contiene voci.',
    },
    contactForm: {
      title: 'Scrivimi un messaggio',
      intro: 'Compila i campi: il messaggio arriva nella mia casella, non viene pubblicato.',
      trapLabel: 'Non compilare questo campo',
      name: 'Nome',
      email: 'Email',
      message: 'Messaggio',
      sending: 'Invio…',
      submit: 'Invia messaggio',
      hint: 'Tutti i campi sono obbligatori.',
      fieldErrors: {
        name: 'Controlla il nome.',
        email: 'Controlla l’indirizzo email.',
        message: 'Controlla il messaggio.',
      },
      notConfigured: 'Il form non è configurato. Puoi scrivermi direttamente via email.',
      invalidFields: 'Controlla i campi segnalati e riprova.',
      notSent: 'Il messaggio non è partito. Riprova tra poco.',
      noResponse: 'Il servizio non ha risposto. Controlla la connessione e riprova.',
      sent: 'Messaggio inviato. Ti rispondo appena possibile.',
      alsoWrite: 'Puoi anche scrivermi a',
    },
    footer: {
      backToTop: 'Torna su',
    },
    states: {
      bootLoading: 'Caricamento dei contenuti dal CMS…',
      errorTitle: 'Impossibile caricare i contenuti',
      errorUnknown: 'Errore sconosciuto durante la chiamata al CMS.',
      endpoint: 'Endpoint',
      server: 'Server',
      profileCollection: 'Collezione profilo',
      checking: 'verifica…',
      retry: 'Riprova',
      fallbackDisabled: 'Schermata di manutenzione disattivata',
      hints: {
        mixedContent:
          'La pagina è servita in HTTPS ma Directus è in HTTP: il browser blocca la richiesta (mixed content). Serve un reverse proxy o un tunnel con TLS.',
        unreachable: (url) =>
          `Directus non risponde su ${url}: verifica che il servizio sia attivo e che il dispositivo sia sulla stessa rete o VPN.`,
        forbidden:
          'Directus risponde ma la lettura di profilo è negata: abilita il permesso Public → Read sulla collezione e sul campo contatti.',
        notFound:
          'La collezione profilo non è raggiungibile: controlla il nome e che sia configurata come singleton.',
        generic: 'Controlla la console del browser per il dettaglio della richiesta fallita.',
      },
      health: {
        ok: 'raggiungibile',
        FORBIDDEN: 'raggiungibile (health protetto)',
        forbidden: 'permessi insufficienti (403)',
        readable: 'lettura consentita',
        'not-found': 'collezione non trovata',
        unsupported: 'endpoint non disponibile',
        unreachable: 'non raggiungibile',
        NETWORK: 'errore di rete',
        TIMEOUT: 'timeout',
        unknown: 'sconosciuto',
      },
      maintenance: {
        label: 'Manutenzione',
        titleBefore: 'Torno',
        titleEm: 'tra poco',
      },
      emptyProfileTitle: 'Profilo non compilato',
      emptyProfileTextBefore: 'Directus ha risposto correttamente ma il singleton ',
      emptyProfileTextAfter: ' è vuoto. Compila i campi dal CMS e ricarica.',
      reload: 'Ricarica',
    },
  },

  en: {
    common: {
      skipToContent: 'Skip to content',
      personFallback: 'profile',
    },
    nav: {
      top: 'Home',
      'chi-sono': 'About',
      competenze: 'Skills',
      percorso: 'Experience',
      progetti: 'Projects',
      contatti: 'Contact',
      backToTop: (label) => `Back to top — ${label}`,
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      menuLabel: 'Navigation menu',
      sectionsLabel: 'Site sections',
      mainLabel: 'Main navigation',
    },
    theme: {
      toLight: 'Switch to light theme',
      toDark: 'Switch to dark theme',
    },
    language: {
      toggle: 'Passa all’italiano',
      switchTo: 'Language',
    },
    hero: {
      nameMissing: 'Name not set',
      portraitAlt: (name) => `Portrait of ${name}`,
      available: 'Available',
      contactMe: 'Contact me',
      viewProjects: 'View projects',
      scroll: 'scroll',
    },
    about: {
      position: 'Position',
      where: 'Location',
      languages: 'Languages',
      availability: 'Availability',
      availableValue: 'Open to new opportunities',
      cv: 'Resume',
      downloadPdf: 'Download PDF',
      bioEmptyBefore: 'The ',
      bioEmptyAfter: ' field is empty: fill it in Directus to show this text.',
    },
    skills: {
      emptyBefore: 'The ',
      emptyAfter: ' field has no entries.',
    },
    projects: {
      all: 'All',
      filterLabel: 'Filter projects by category',
      untitled: 'Untitled',
      details: 'Details',
      code: 'Code',
      view: 'View',
      missingTitle: 'Projects collection to be populated',
      emptyTitle: 'No projects published',
      placeholder:
        'This section is already connected to /items/progetti: create records in Directus with titolo, descrizione, categoria, anno, cover, stack, repository and url, and they will appear here with category filters.',
    },
    projectDialog: {
      close: 'Close details',
      imageAlt: (title, index) => `${title} — image ${index}`,
      imageLabel: (index, total) => `Image ${index} of ${total}`,
      untitled: 'Untitled',
      code: 'Code',
      viewProject: 'View project',
    },
    timeline: {
      missingTitle: 'Experience collection to be connected',
      emptyTitle: 'No experience published',
      placeholder:
        'If the collection does not exist, create it in Directus with the fields ruolo, organizzazione, tipo, inizio, fine, descrizione and competenze. If it already exists, enable the Public → Read permission. As soon as there are records, this section fills by itself.',
    },
    contact: {
      emailEmptyBefore: 'The ',
      emailEmptyAfter: ' field is empty in Directus.',
      basedIn: (place) => `Based in: ${place}. `,
      replyTime: 'I usually reply within one working day.',
      socialEmptyBefore: 'The ',
      socialEmptyAfter: ' repeater field has no entries.',
    },
    contactForm: {
      title: 'Send me a message',
      intro: 'Fill in the fields: the message goes to my inbox and is not published.',
      trapLabel: 'Do not fill in this field',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      sending: 'Sending…',
      submit: 'Send message',
      hint: 'All fields are required.',
      fieldErrors: {
        name: 'Check the name.',
        email: 'Check the email address.',
        message: 'Check the message.',
      },
      notConfigured: 'The form is not configured. You can email me directly.',
      invalidFields: 'Check the highlighted fields and try again.',
      notSent: 'The message did not go through. Try again later.',
      noResponse: 'The service did not respond. Check your connection and try again.',
      sent: 'Message sent. I will reply as soon as possible.',
      alsoWrite: 'You can also write to me at',
    },
    footer: {
      backToTop: 'Back to top',
    },
    states: {
      bootLoading: 'Loading content from the CMS…',
      errorTitle: 'Unable to load content',
      errorUnknown: 'Unknown error while calling the CMS.',
      endpoint: 'Endpoint',
      server: 'Server',
      profileCollection: 'Profile collection',
      checking: 'checking…',
      retry: 'Retry',
      fallbackDisabled: 'Maintenance screen disabled',
      hints: {
        mixedContent:
          'The page is served over HTTPS but Directus is on HTTP: the browser blocks the request (mixed content). A reverse proxy or a TLS tunnel is needed.',
        unreachable: (url) =>
          `Directus does not respond on ${url}: check that the service is running and that the device is on the same network or VPN.`,
        forbidden:
          'Directus responds but reading the profile is denied: enable Public → Read on the collection and on the contatti field.',
        notFound:
          'The profile collection is not reachable: check the name and that it is configured as a singleton.',
        generic: 'Check the browser console for details of the failed request.',
      },
      health: {
        ok: 'reachable',
        FORBIDDEN: 'reachable (health protected)',
        forbidden: 'insufficient permissions (403)',
        readable: 'read allowed',
        'not-found': 'collection not found',
        unsupported: 'endpoint not available',
        unreachable: 'unreachable',
        NETWORK: 'network error',
        TIMEOUT: 'timeout',
        unknown: 'unknown',
      },
      maintenance: {
        label: 'Maintenance',
        titleBefore: 'Back',
        titleEm: 'soon',
      },
      emptyProfileTitle: 'Profile not filled in',
      emptyProfileTextBefore: 'Directus responded correctly but the singleton ',
      emptyProfileTextAfter: ' is empty. Fill in the fields from the CMS and reload.',
      reload: 'Reload',
    },
  },
}

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectLanguage)

  const setLang = useCallback((next) => {
    const value = LANGUAGES.includes(next) ? next : 'it'
    persistLanguage(value)
    setLangState(value)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(
    () => ({ lang, setLang, t: TRANSLATIONS[lang] ?? TRANSLATIONS.it }),
    [lang, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    return { lang: 'it', setLang: () => {}, t: TRANSLATIONS.it }
  }
  return context
}
