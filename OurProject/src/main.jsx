import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from "react-router-dom"
import { NotificationProvider } from './Context/NotificationContext.jsx'

axios.interceptors.request.use((cfg) => {
  try {
    const raw = localStorage.getItem('userToken')
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed?.token && !cfg.headers?.Authorization) {
      cfg.headers = cfg.headers || {}
      cfg.headers.Authorization = `Bearer ${parsed.token}`
    }
  } catch {
    // ignore malformed localStorage
  }
  return cfg
})

// Prevent mouse-wheel scrolling from incrementing/decrementing number inputs
document.addEventListener(
  'wheel',
  (e) => {
    if (document.activeElement?.type === 'number') {
      document.activeElement.blur()
    }
  },
  { passive: true }
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </BrowserRouter>
  </StrictMode>,
)
