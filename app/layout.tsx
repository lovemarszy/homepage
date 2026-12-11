import { SiteMeta, SiteViewport } from './components/siteMeta'
import './globals.css'
import Footer from './components/Footer'
import Sky from './components/Sky'
import { Providers } from './components/Providers'

// Load icon styles once, without injecting CSS from client JavaScript.
import '@fortawesome/fontawesome-svg-core/styles.css'
import { config } from '@fortawesome/fontawesome-svg-core'
config.autoAddCss = false

import localFont from 'next/font/local'
const overpass = localFont({
  src: './fonts/overpass-latin.woff2',
  variable: '--font-overpass',
  weight: '100 900',
  display: 'swap',
})

export const metadata = SiteMeta
export const viewport = SiteViewport

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${overpass.variable} font-sans`} suppressHydrationWarning>
      <body className="box-border flex min-h-[100dvh] flex-col bg-[#F3F2EE] tracking-tight text-[#5f5f64] antialiased selection:bg-sky-600/20 dark:bg-[#04060b] dark:text-[#9aa3b2] md:tracking-normal">
        <Providers>
          <Sky />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
