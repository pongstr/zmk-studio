import type { ReactNode } from 'react'
import {
  Tooltip as ShadcnTooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export interface TooltipProps {
  children: ReactNode
  label: string
}

export const Tooltip = ({ children, label }: TooltipProps) => {
  return (
    <ShadcnTooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent sideOffset={5}>{label}</TooltipContent>
    </ShadcnTooltip>
  )
}
