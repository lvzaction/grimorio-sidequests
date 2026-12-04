import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-700.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/cormorant-garamond/latin-700-italic.css'
import '@fontsource/noto-serif-jp/500.css'
import App from './App'
import { banco } from './data/banco'
import { aplicarSeed, pedirPersistencia } from './db'
import './styles/tokens.css'

registerSW({ immediate: true })
aplicarSeed(banco).catch((e) => console.error('Falha ao carregar o banco inicial', e))
pedirPersistencia()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
