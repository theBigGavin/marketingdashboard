import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { initTvMode } from '@/lib/tv'
import { initTvFocus } from '@/lib/tvFocus'
import { initDesktopMode } from '@/lib/desktop'
import { initUtmTracking } from '@/lib/utm'
import { initLang } from '@/i18n'
initTvMode()
initTvFocus()
initDesktopMode()
initUtmTracking()
// i18n: index.html 的 lang-boot 脚本已按 localStorage/?lang 预切语言(防闪烁), 此处幂等对齐 <html lang> 与静态文案
initLang()

// PWA: 仅生产环境注册 Service Worker(缓存静态构建产物, 行情接口不缓存)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
