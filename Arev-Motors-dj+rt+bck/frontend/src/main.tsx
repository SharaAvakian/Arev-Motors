import { MotionConfig } from 'framer-motion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './theme/ThemeProvider'
import './index.css'
import App from './App.tsx'

// reducedMotion="user" makes every framer-motion animation in the app
// (scroll parallax, stagger reveals, page transitions, the mobile nav
// slide) automatically resolve to instant/opacity-only when the visitor
// has reduced motion set at the OS level. The global CSS rule in
// global.css only catches CSS transitions/animations, not
// framer-motion's own JS-driven ones, so both are needed.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
