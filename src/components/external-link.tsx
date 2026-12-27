import { PropsWithChildren } from 'react'

import { ExternalLink as LinkIcon } from 'lucide-react'

export interface ExternalLinkProps {
  href: string
}

export const ExternalLink = ({
  href,
  children,
}: PropsWithChildren<ExternalLinkProps>) => {
  return (
    <a className="flex justify-center items-center mx-0.5 text-primary hover:underline" target="_blank" href={href}>
     <span>{children}</span>
      <LinkIcon className="mx-1 inline-block w-4 align-text-top" />
    </a>
  )
}
