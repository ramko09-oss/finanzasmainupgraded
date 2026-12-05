import Providers from './Providers'
import './fonts.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Providers><App /></Providers>
  </StrictMode>,
)
