import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { OverlayProvider } from './components/overlay.jsx'
import { LangProvider } from './lib/i18n.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <LangProvider>
        <OverlayProvider>
          <App />
        </OverlayProvider>
      </LangProvider>
    </HashRouter>
  </React.StrictMode>,
)
