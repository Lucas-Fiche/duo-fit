import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import { Providers } from './app/providers'
import './index.css'
// Precisa carregar cedo para capturar o evento de instalação do PWA.
import './lib/pwaInstall'

// Registra o service worker do PWA (instalável + funciona com rede ruim).
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <App />
    </Providers>
  </StrictMode>,
)
