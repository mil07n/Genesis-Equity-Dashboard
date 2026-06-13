import type { Metadata } from 'next'
import { Space_Grotesk, JetBrains_Mono, Inter } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: {
    default: 'Genesis | Equity Analytics',
    template: '%s | Genesis',
  },
  description:
    'Institutional-grade equity analytics dashboard with ML forecasting, macro structure analysis, and AI-driven market intelligence.',
  keywords: ['equity analytics', 'stock market', 'portfolio tracker', 'ML prediction', 'macrostructure'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${inter.variable} h-full`}
      style={{ backgroundColor: '#000000' }}
    >
      <body
        className="h-full antialiased"
        style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}
      >
        {children}
      </body>
    </html>
  )
}
