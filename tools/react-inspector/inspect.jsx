import React from 'react'
import { createRoot } from 'react-dom/client'
import { initialize as initializeFrontend } from 'react-devtools-inline/frontend'
import monitorRuntime from './runtime-monitor.js'

// DevTools usa su runtime experimental exclusivamente en esta herramienta.
// La aplicación del iframe importa su propio React estable, sin alterar producción.
const frame = document.getElementById('application')
const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }))
const nextMode = new URLSearchParams(window.location.search).has('next')
frame.src = nextMode ? 'http://127.0.0.1:3004/' : '/frame.html'
await loaded
const DevTools = initializeFrontend(frame.contentWindow)
const inspectorRoot = import.meta.hot?.data.root ?? createRoot(document.getElementById('inspector'))
if (import.meta.hot) import.meta.hot.data.root = inspectorRoot
inspectorRoot.render(<DevTools showTabBar />)
const stopMonitor = nextMode ? () => {} : monitorRuntime(frame.contentWindow, document.getElementById('runtime-monitor'))
if (nextMode) document.getElementById('runtime-monitor').textContent = 'Next.js en desarrollo · localhost:3004\nComponents y Profiler inspeccionan la aplicación real del iframe.\nLas mediciones Lighthouse usan el build de producción en :3000.'
window.addEventListener('pagehide', stopMonitor, { once: true })
if (import.meta.hot) import.meta.hot.dispose(() => { window.removeEventListener('pagehide', stopMonitor); stopMonitor() })
frame.contentWindow.postMessage({ type: 'sidaa:activate-inspector', effects: new URLSearchParams(window.location.search).has('effects') }, nextMode ? 'http://127.0.0.1:3004' : window.location.origin)
