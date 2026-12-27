import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/pages/app'
import { TooltipProvider } from '@/components/ui/tooltip'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TooltipProvider delay={1000}>
      <App />
    </TooltipProvider>
  </React.StrictMode>,
)
