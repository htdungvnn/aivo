import { useState } from 'react'
import { formatMessage, localeLabels, useLocale } from '@aivo/i18n/react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const { locale, setLocale, toggleLocale, t } = useLocale()

  return (
    <>
      <div className="language-switcher">
        <label htmlFor="locale-select">{t.languageLabel}</label>
        <select
          id="locale-select"
          value={locale}
          onChange={(event) => setLocale(event.target.value as typeof locale)}
        >
          <option value="vi">{localeLabels.vi}</option>
          <option value="en">{localeLabels.en}</option>
        </select>
        <button type="button" className="counter" onClick={toggleLocale}>
          {locale === 'vi' ? 'EN' : 'VI'}
        </button>
      </div>

      <section id="center">
        <div className="hero">
          <img src="/brand/aivo-logo.svg" className="base" width="170" height="179" alt="aivo" />
          <img src="/brand/aivo-lockup.svg" className="framework" alt="aivo" />
        </div>
        <div>
          <h1>{t.getStarted}</h1>
          <p>
            {formatMessage(t.editInstructions, {
              file: 'src/App.tsx',
              feature: 'HMR',
            })}
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          {t.count(count)}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>{t.documentation}</h2>
          <p>{t.documentationSubtitle}</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src="/brand/aivo-logo.svg" alt="" />
                {t.exploreVite}
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src="/brand/aivo-lockup.svg" alt="" />
                {t.learnMore}
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>{t.connectWithUs}</h2>
          <p>{t.connectSubtitle}</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
