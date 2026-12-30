import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageContext.jsx'
import App from './App.jsx'
import './styles/index.css'
import { installSwipe } from './swipe.js'

// telefonon / érintőképernyőn húzással lehet lapozni ott, ahol van előre-vissza lépés
installSwipe()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
