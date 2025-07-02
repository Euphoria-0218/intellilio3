'use client'
import type { FC } from 'react'

type LogoSiteProps = {
  className?: string
  theme ?: 'light' | 'dark',
}

const LogoSite: FC<LogoSiteProps> = ({
  className,
  theme = 'light',
}) => {


  const src = theme == 'light' ? '/logo/logo-site.png' : '/logo/logo-site-dark.png'
  return (
    <img
      src={src}
      className={`block w-auto h-10 ${className}`}
      alt='logo'
    />
  )
}

export default LogoSite
