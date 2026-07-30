import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { DevNote } from './DevNote'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DevNote />
  </StrictMode>,
)
