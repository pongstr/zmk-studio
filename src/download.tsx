import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

import { Download } from '@/pages/download-page'
import { TooltipProvider } from '@/components/ui/tooltip'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TooltipProvider>
      <Download />
    </TooltipProvider>
  </React.StrictMode>,
)
