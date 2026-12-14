import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'SilentOp',
  description: 'Trading calendar: daily P&L at a glance.',
  icons: {
    icon: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
    shortcut: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
    apple: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`,
  },
  openGraph: {
    title: 'SilentOp',
    description: 'Trading calendar: daily P&L at a glance.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
